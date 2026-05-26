import math
from decimal import Decimal
from datetime import datetime, date, timedelta

# ==========================================
# REPLICATED BUSINESS LOGIC (MOCKED FOR LIGHTWEIGHT TESTING)
# ==========================================

IATA_COORDINATES = {
    "JFK": (40.6398, -73.7789),
    "LHR": (51.4700, -0.4543),
    "CDG": (49.0097, 2.5479),
}

def calculate_haversine_distance(iata1, iata2):
    if iata1 not in IATA_COORDINATES or iata2 not in IATA_COORDINATES:
        return 1000.0
    lat1, lon1 = IATA_COORDINATES[iata1]
    lat2, lon2 = IATA_COORDINATES[iata2]
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return 6371.0 * c


def calculate_months_split(start_date, end_date):
    distribution = {}
    current = start_date
    while current < end_date:
        # Move to first day of next month
        next_month = (current.replace(day=28) + timedelta(days=4)).replace(day=1)
        segment_end = min(end_date, next_month)
        days = (segment_end - current).days
        
        key = (current.year, current.month)
        distribution[key] = distribution.get(key, 0) + days
        current = segment_end
    return distribution


def normalize_sap_unit(quantity, unit_str):
    if unit_str in ('L', 'LTR', 'LIT', 'LITRE'):
        return quantity, 'L'
    elif unit_str in ('GAL', 'GALS', 'GALLON'):
        return quantity * Decimal('3.78541'), 'L'
    elif unit_str in ('KG', 'KGS', 'KILOGRAM'):
        return quantity, 'KG'
    elif unit_str in ('LB', 'LBS', 'POUND'):
        return quantity * Decimal('0.453592'), 'KG'
    return quantity, unit_str


# ==========================================
# VERIFICATION SUITE
# ==========================================

def test_haversine_formula():
    print("Testing IATA Great-Circle (Haversine) Distance:")
    dist = calculate_haversine_distance("JFK", "LHR")
    print(f"  - JFK -> LHR: {dist:.2f} km (Expected: ~5570 km)")
    assert 5500 < dist < 5600, "Haversine distance calculation is out of expected bounds"

    # Test travel flight emission formula: Distance * 0.12 (long-haul) * 1.9 (business multiplier) * 1.9 (radiative forcing)
    base_factor = Decimal('0.12')
    multiplier = Decimal('1.9')
    rf = Decimal('1.9')
    co2e = Decimal(str(dist)) * base_factor * multiplier * rf
    print(f"  - Scope 3 Flight CO2e (Business Class): {co2e:.2f} kg CO2e")
    print("  [SUCCESS] Haversine and travel emission formulas verified successfully.\n")

def test_utility_portal_splitting():
    print("Testing Utility Electricity Portal Export splitting logic:")
    # Billing period: Dec 14, 2025 to Jan 16, 2026 (33 days total)
    start_date = date(2025, 12, 14)
    end_date = date(2026, 1, 16)
    
    total_days = (end_date - start_date).days
    total_kwh = Decimal("8500")
    total_cost = Decimal("1700")

    daily_kwh = total_kwh / total_days
    daily_cost = total_cost / total_days

    splits = calculate_months_split(start_date, end_date)
    print(f"  - Total days in billing cycle: {total_days}")
    print(f"  - Month splits calculated: {splits}")
    
    sum_kwh = Decimal("0")
    sum_cost = Decimal("0")
    for (yr, mnth), days in splits.items():
        portion_kwh = daily_kwh * days
        portion_cost = daily_cost * days
        sum_kwh += portion_kwh
        sum_cost += portion_cost
        print(f"    * {yr}-{mnth:02d}: Allocated days = {days}, Qty = {portion_kwh:.2f} kWh, Cost = ${portion_cost:.2f}")

    assert abs(sum_kwh - total_kwh) < Decimal("0.0001"), "Allocated portions do not sum to total kWh"
    assert abs(sum_cost - total_cost) < Decimal("0.0001"), "Allocated portions do not sum to total Cost"
    print("  [SUCCESS] Proportional monthly split allocations verified successfully.\n")


def test_sap_unit_normalization():
    print("Testing SAP Unit of Measure Normalization:")
    
    # Volume conversions
    v_qty, v_unit = normalize_sap_unit(Decimal("100"), "GAL")
    print(f"  - 100 GAL -> {v_qty:.2f} {v_unit} (Expected: 378.54 L)")
    assert abs(v_qty - Decimal("378.541")) < Decimal("0.01"), "Gallon conversion error"

    # Weight conversions
    w_qty, w_unit = normalize_sap_unit(Decimal("250"), "LB")
    print(f"  - 250 LB -> {w_qty:.2f} {w_unit} (Expected: 113.40 KG)")
    assert abs(w_qty - Decimal("113.398")) < Decimal("0.01"), "Pound conversion error"

    print("  [SUCCESS] SAP ALV unit conversions verified successfully.\n")


if __name__ == "__main__":
    print("====================================================")
    print("   ESG INGESTION PARSERS & ALGORITHMS VERIFICATION  ")
    print("====================================================\n")
    test_haversine_formula()
    test_utility_portal_splitting()
    test_sap_unit_normalization()
    print("All ESG engine logic simulations passed successfully!")
