import csv
import json
import re
import math
from datetime import datetime, date, timedelta
from decimal import Decimal, InvalidOperation
from django.core.exceptions import ValidationError
from django.db.models import Avg
from .models import (
    RawIngestionBatch, NormalizedEmissionRow, ReviewStatus, 
    EmissionScope, AuditAction, AuditLog
)

# Robust IATA Coordinate Cache for Great-Circle (Haversine) Calculations
IATA_COORDINATES = {
    "JFK": (40.6398, -73.7789),
    "LHR": (51.4700, -0.4543),
    "CDG": (49.0097, 2.5479),
    "HND": (35.5494, 139.7798),
    "DXB": (25.2532, 55.3657),
    "SIN": (1.3644, 103.9915),
    "SFO": (37.6190, -122.3749),
    "LAX": (33.9416, -118.4085),
    "ORD": (41.9742, -87.9073),
    "AMS": (52.3105, 4.7683),
    "FRA": (50.0379, 8.5622),
    "HKG": (22.3080, 113.9185),
    "SYD": (-33.9461, 151.1772),
}

# Standardized Emission Factors
SAP_EMISSION_FACTORS = {
    "MAT_DIESEL": {"factor": Decimal("2.68"), "unit": "L", "scope": EmissionScope.SCOPE_1},
    "MAT_PETROL": {"factor": Decimal("2.31"), "unit": "L", "scope": EmissionScope.SCOPE_1},
    "MAT_STEEL": {"factor": Decimal("1.85"), "unit": "KG", "scope": EmissionScope.SCOPE_3},
    "MAT_PAPER": {"factor": Decimal("0.95"), "unit": "KG", "scope": EmissionScope.SCOPE_3},
}
SAP_DEFAULT_FACTOR = Decimal("1.50")


def run_flagging_engine(row, organization):
    """
    Highly defensive Suspicious Data Flagging Engine.
    Executes rules to detect negative values and cost/quantity outliers (>= 3x or <= 0.1x) 
    compared to the tenant's historical averages.
    """
    flag_reasons = []

    # Rule 1: Negative Values Detection
    if row.normalized_quantity < 0:
        flag_reasons.append(f"Negative normalized quantity detected: {row.normalized_quantity}")
    if row.cost is not None and row.cost < 0:
        flag_reasons.append(f"Negative cost detected: {row.cost}")

    # Rule 2: Historical Outlier Detection (only check if quantity is non-zero)
    if row.normalized_quantity > 0:
        # Fetch historical records for this specific combination under this Organization (excluding current row)
        history = NormalizedEmissionRow.objects.filter(
            organization=organization,
            source_identifier=row.source_identifier
        ).exclude(id=row.id)

        # Average Quantity calculation
        avg_qty = history.aggregate(Avg('normalized_quantity'))['normalized_quantity__avg']
        if avg_qty is not None and avg_qty > 0:
            avg_qty = Decimal(str(avg_qty))
            qty_ratio = row.normalized_quantity / avg_qty
            if qty_ratio >= 3:
                flag_reasons.append(f"Quantity ({row.normalized_quantity} {row.normalized_unit}) is {qty_ratio:.1f}x the historical average ({avg_qty:.1f})")
            elif qty_ratio <= Decimal("0.1"):
                flag_reasons.append(f"Quantity ({row.normalized_quantity} {row.normalized_unit}) is abnormally low ({qty_ratio:.3f}x) compared to historical average ({avg_qty:.1f})")

        # Average Cost-per-Unit calculation
        if row.cost is not None and row.cost > 0:
            # Query history with cost and quantity
            valid_history = [
                h for h in history 
                if h.cost is not None and h.cost > 0 and h.normalized_quantity > 0
            ]
            if valid_history:
                avg_cost_per_unit = sum(h.cost / h.normalized_quantity for h in valid_history) / len(valid_history)
                current_cost_per_unit = row.cost / row.normalized_quantity
                cost_ratio = current_cost_per_unit / avg_cost_per_unit

                if cost_ratio >= 3:
                    flag_reasons.append(f"Unit cost (${current_cost_per_unit:.2f}/unit) is {cost_ratio:.1f}x the historical average (${avg_cost_per_unit:.2f}/unit)")
                elif cost_ratio <= Decimal("0.1"):
                    flag_reasons.append(f"Unit cost (${current_cost_per_unit:.2f}/unit) is abnormally low ({cost_ratio:.3f}x) compared to historical average (${avg_cost_per_unit:.2f}/unit)")

    # If any flag reasons were gathered, mark the row as flagged
    if flag_reasons:
        row.status = ReviewStatus.FLAGGED
        row.flagged_reason = " | ".join(flag_reasons)
    else:
        row.status = ReviewStatus.PENDING_REVIEW
        row.flagged_reason = None


# --- 1. SAP ALV Grid Export Parser ---
def parse_sap_csv(batch, csv_text):
    """
    Parses SAP ALV grid CSV mock files.
    Headers: BUDAT (Posting Date), WRBTR (Cost), MEINS (Unit), WERKS (Plant), MATNR (Material).
    """
    reader = csv.DictReader(csv_text.splitlines())
    
    # Defensive check on headers
    required_fields = {'BUDAT', 'WRBTR', 'MEINS', 'WERKS', 'MATNR'}
    if not required_fields.issubset(set(reader.fieldnames or [])):
        missing = required_fields - set(reader.fieldnames or [])
        raise ValidationError(f"Missing required SAP headers: {', '.join(missing)}")
    
    processed_count = 0
    errors = []

    for index, row_dict in enumerate(reader, start=1):
        try:
            # 1. Parse Date (BUDAT)
            raw_budat = row_dict['BUDAT'].strip()
            activity_date = parse_flexible_date(raw_budat)
            
            # 2. Parse Cost (WRBTR)
            raw_wrbtr = row_dict['WRBTR'].replace(',', '').strip()
            cost = Decimal(raw_wrbtr) if raw_wrbtr else Decimal('0.00')

            # 3. Parse and Normalize Unit of Measure (MEINS)
            raw_meins = row_dict['MEINS'].strip().upper()
            qty_raw = Decimal(row_dict.get('MENGE', '1').replace(',', '').strip() or '1') # Menge is Qty
            
            normalized_qty, normalized_unit = normalize_sap_unit(qty_raw, raw_meins)

            # 4. Plant (WERKS) and Material (MATNR)
            werks = row_dict['WERKS'].strip()
            matnr = row_dict['MATNR'].strip()

            # Calculate Emissions
            mat_factor = SAP_EMISSION_FACTORS.get(matnr, {"factor": SAP_DEFAULT_FACTOR, "unit": normalized_unit, "scope": EmissionScope.SCOPE_3})
            co2e_kg = normalized_qty * mat_factor["factor"]
            scope = mat_factor["scope"]

            source_id = f"SAP-{werks}-{matnr}-{activity_date.strftime('%Y%m%d')}-{index}"

            # Create entry
            row = NormalizedEmissionRow(
                organization=batch.organization,
                batch=batch,
                scope=scope,
                source_identifier=source_id,
                activity_date=activity_date,
                raw_data=row_dict,
                normalized_quantity=normalized_qty,
                normalized_unit=normalized_unit,
                normalized_co2e_kg=co2e_kg,
                cost=cost,
            )
            
            # Evaluate flagging rules
            run_flagging_engine(row, batch.organization)
            row.save()
            
            # Audit creation
            AuditLog.objects.create(
                organization=batch.organization,
                normalized_row=row,
                action=AuditAction.CREATE,
                new_value={"source": "SAP_CSV", "status": row.status, "co2e_kg": str(co2e_kg)},
            )
            processed_count += 1

        except Exception as e:
            errors.append(f"Row {index} failed: {str(e)}")

    # Update Batch Logs
    batch.status = 'COMPLETED' if not errors else 'FAILED'
    batch.import_log = f"Processed {processed_count} rows successfully.\n" + "\n".join(errors)
    batch.save()
    
    if errors:
        raise ValidationError(f"Completed with errors: {len(errors)} failed.")


def parse_flexible_date(date_str):
    """Parses various date format strings safely."""
    for fmt in ('%Y%m%d', '%Y-%m-%d', '%m/%d/%Y', '%d.%m.%Y'):
        try:
            return datetime.strptime(date_str, fmt).date()
        except ValueError:
            pass
    raise ValueError(f"Unable to parse date string: {date_str}")


def normalize_sap_unit(quantity, unit_str):
    """Standardizes SAP units of measure to metric equivalents."""
    if unit_str in ('L', 'LTR', 'LIT', 'LITRE'):
        return quantity, 'L'
    elif unit_str in ('GAL', 'GALS', 'GALLON'):
        return quantity * Decimal('3.78541'), 'L'
    elif unit_str in ('KG', 'KGS', 'KILOGRAM'):
        return quantity, 'KG'
    elif unit_str in ('G', 'GR', 'GRAM'):
        return quantity / Decimal('1000.0'), 'KG'
    elif unit_str in ('LB', 'LBS', 'POUND'):
        return quantity * Decimal('0.453592'), 'KG'
    else:
        # Pass through unknown units as they are
        return quantity, unit_str


# --- 2. Utility Electricity Portal Export Parser ---
def parse_utility_csv(batch, csv_text):
    """
    Parses Portal Utility Electricity exports.
    Proportionally splits billing cycles across months by calculating daily rates.
    Headers: Billing Period (e.g. 2025-12-14 to 2026-01-16), Peak kWh, Off-Peak kWh, Demand kW, Cost
    """
    reader = csv.DictReader(csv_text.splitlines())
    
    required_fields = {'Billing Period', 'Peak kWh', 'Off-Peak kWh', 'Demand kW', 'Cost'}
    if not required_fields.issubset(set(reader.fieldnames or [])):
        missing = required_fields - set(reader.fieldnames or [])
        raise ValidationError(f"Missing required Utility Portal headers: {', '.join(missing)}")

    processed_count = 0
    errors = []

    for index, row_dict in enumerate(reader, start=1):
        try:
            # Parse periods
            period_str = row_dict['Billing Period'].strip()
            dates = [d.strip() for d in re.split(r'to|\-|–', period_str)]
            if len(dates) != 2:
                raise ValueError(f"Invalid Billing Period range layout: '{period_str}'")
            
            start_date = parse_flexible_date(dates[0])
            end_date = parse_flexible_date(dates[1])
            
            if start_date >= end_date:
                raise ValueError(f"Start date {start_date} is after or same as end date {end_date}")

            total_days = (end_date - start_date).days
            if total_days <= 0:
                raise ValueError(f"Billing Period has 0 days: {period_str}")

            peak_kwh = Decimal(row_dict['Peak kWh'].replace(',', '').strip() or '0')
            off_peak_kwh = Decimal(row_dict['Off-Peak kWh'].replace(',', '').strip() or '0')
            demand_kw = Decimal(row_dict['Demand kW'].replace(',', '').strip() or '0')
            cost = Decimal(row_dict['Cost'].replace(',', '').strip() or '0')

            total_kwh = peak_kwh + off_peak_kwh
            daily_kwh = total_kwh / total_days
            daily_cost = cost / total_days

            # Split billing cycle into monthly portions
            months_distribution = calculate_months_split(start_date, end_date)
            
            for (year, month), month_days in months_distribution.items():
                split_qty = daily_kwh * month_days
                split_cost = daily_cost * month_days
                
                # Grid Emission Factor (0.38 kg CO2e / kWh)
                co2e_kg = split_qty * Decimal('0.38')
                
                repr_date = date(year, month, 1)
                source_id = f"UTIL-ELEC-{year}{month:02d}-{index}"

                row = NormalizedEmissionRow(
                    organization=batch.organization,
                    batch=batch,
                    scope=EmissionScope.SCOPE_2,
                    source_identifier=source_id,
                    activity_date=repr_date,
                    raw_data={**row_dict, "split_days": month_days, "original_period": period_str},
                    normalized_quantity=split_qty,
                    normalized_unit="KWH",
                    normalized_co2e_kg=co2e_kg,
                    cost=split_cost,
                )
                
                run_flagging_engine(row, batch.organization)
                row.save()

                AuditLog.objects.create(
                    organization=batch.organization,
                    normalized_row=row,
                    action=AuditAction.CREATE,
                    new_value={"source": "UTILITY_PORTAL", "split_days": month_days, "co2e_kg": str(co2e_kg)},
                )
                processed_count += 1

        except Exception as e:
            errors.append(f"Row {index} failed: {str(e)}")

    batch.status = 'COMPLETED' if not errors else 'FAILED'
    batch.import_log = f"Processed {processed_count} monthly split entries successfully.\n" + "\n".join(errors)
    batch.save()

    if errors:
        raise ValidationError(f"Completed with errors: {len(errors)} failed.")


def calculate_months_split(start_date, end_date):
    """
    Splits range of dates into calendar months, counting how many days fall in each.
    Returns: Dict of {(year, month): day_count}
    """
    distribution = {}
    current = start_date
    while current < end_date:
        next_month = (current.replace(day=28) + timedelta(days=4)).replace(day=1)
        segment_end = min(end_date, next_month)
        days = (segment_end - current).days
        
        key = (current.year, current.month)
        distribution[key] = distribution.get(key, 0) + days
        
        current = segment_end
    return distribution


# --- 3. Corporate Travel JSON Parser ---
def parse_travel_json(batch, json_text):
    """
    Parses corporate travel JSON arrays (representing flights).
    Extracts route arrays of airport codes, performs Haversine distances, 
    applies flight length and class emission factor with radiative forcing.
    """
    try:
        payload = json.loads(json_text)
    except json.JSONDecodeError as je:
        raise ValidationError(f"Malformed travel JSON: {str(je)}")

    if not isinstance(payload, list):
        raise ValidationError("Payload must be a JSON array of travel itineraries.")

    processed_count = 0
    errors = []

    for index, itinerary in enumerate(payload, start=1):
        try:
            route = itinerary.get("route", [])
            cabin_class = itinerary.get("class", "Economy").strip()
            raw_cost = itinerary.get("cost", 0)
            cost = Decimal(str(raw_cost))
            
            raw_date = itinerary.get("date", "")
            activity_date = parse_flexible_date(raw_date) if raw_date else date.today()

            if len(route) < 2:
                raise ValueError("Flight itinerary must contain at least 2 airport codes in route.")

            # Calculate total distance across the route pairs
            total_distance_km = Decimal('0.00')
            for i in range(len(route) - 1):
                from_airport = route[i].strip().upper()
                to_airport = route[i+1].strip().upper()
                
                dist = calculate_haversine_distance(from_airport, to_airport)
                total_distance_km += Decimal(str(dist))

            # Emission Factor Determination (Short-haul vs Long-haul)
            # Short-haul: < 3700 km -> 0.18 kg CO2e/km
            # Long-haul: >= 3700 km -> 0.12 kg CO2e/km
            base_factor = Decimal('0.18') if total_distance_km < Decimal('3700') else Decimal('0.12')

            # Class Multipliers
            class_multipliers = {
                "Economy": Decimal("1.0"),
                "Premium Economy": Decimal("1.3"),
                "Business": Decimal("1.9"),
                "First Class": Decimal("2.5"),
            }
            multiplier = class_multipliers.get(cabin_class, Decimal("1.0"))

            # Calculate emissions: Distance * Base Factor * Class Multiplier * Radiative Forcing (1.9x)
            radiative_forcing = Decimal("1.9")
            co2e_kg = total_distance_km * base_factor * multiplier * radiative_forcing

            source_id = f"TRAVEL-{'-'.join(route)}-{activity_date.strftime('%Y%m%d')}-{index}"

            row = NormalizedEmissionRow(
                organization=batch.organization,
                batch=batch,
                scope=EmissionScope.SCOPE_3,
                source_identifier=source_id,
                activity_date=activity_date,
                raw_data=itinerary,
                normalized_quantity=total_distance_km,
                normalized_unit="KM",
                normalized_co2e_kg=co2e_kg,
                cost=cost,
            )

            run_flagging_engine(row, batch.organization)
            row.save()

            AuditLog.objects.create(
                organization=batch.organization,
                normalized_row=row,
                action=AuditAction.CREATE,
                new_value={"source": "TRAVEL_JSON", "cabin_class": cabin_class, "co2e_kg": str(co2e_kg)},
            )
            processed_count += 1

        except Exception as e:
            errors.append(f"Itinerary {index} failed: {str(e)}")

    batch.status = 'COMPLETED' if not errors else 'FAILED'
    batch.import_log = f"Processed {processed_count} travel rows successfully.\n" + "\n".join(errors)
    batch.save()

    if errors:
        raise ValidationError(f"Completed with errors: {len(errors)} failed.")


def calculate_haversine_distance(iata1, iata2):
    """
    Haversine formula to compute great-circle distance between airport IATA pairs.
    """
    if iata1 not in IATA_COORDINATES or iata2 not in IATA_COORDINATES:
        # Return a fallback distance of 1000 km per leg for unknown airport codes 
        # to ensure the enterprise system never hard crashes.
        return 1000.0

    lat1, lon1 = IATA_COORDINATES[iata1]
    lat2, lon2 = IATA_COORDINATES[iata2]

    # Convert coordinates to radians
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    radius_km = 6371.0  # Earth's radius in kilometers
    
    return radius_km * c
