from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from django.core.exceptions import ValidationError
from django.db import transaction
from django.shortcuts import get_object_or_400
from django.http import Http404
import uuid

from .models import (
    Organization, RawIngestionBatch, NormalizedEmissionRow, 
    ReviewStatus, AuditLog, AuditAction, SourceType
)
from .serializers import (
    RawIngestionBatchSerializer, NormalizedEmissionRowSerializer
)
from .parsers import parse_sap_csv, parse_utility_csv, parse_travel_json


def get_tenant_organization(request):
    """
    Resolves the Organization (Tenant) strictly from the request header.
    If header 'X-Tenant-ID' is absent, falls back to a default global org 
    or dynamically creates one for seamless prototype local testing.
    """
    tenant_header = request.META.get('HTTP_X_TENANT_ID')
    
    if not tenant_header:
        org, _ = Organization.objects.get_or_create(
            name="Global Standard Corp",
            defaults={"id": uuid.UUID("11111111-1111-1111-1111-111111111111")}
        )
        return org
        
    try:
        tenant_uuid = uuid.UUID(tenant_header)
        org, _ = Organization.objects.get_or_create(
            id=tenant_uuid,
            defaults={"name": f"Enterprise Tenant {str(tenant_uuid)[:8]}"}
        )
        return org
    except (ValueError, TypeError):
        raise ValidationError("Invalid X-Tenant-ID header format. Must be a valid UUID.")


class DataIngestionView(APIView):
    """
    Unified entrypoint to ingest ESG source formats (SAP CSV, Utility CSV, or Travel JSON).
    Validates, spins up parser services and runs automatic flagging rules.
    """
    def post(self, request, *args, **kwargs):
        try:
            org = get_tenant_organization(request)
        except ValidationError as ve:
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)

        source_type = request.data.get('source_type')
        if source_type not in SourceType.values:
            return Response(
                {"error": f"Invalid source_type. Choose from {SourceType.values}"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Retrieve file contents or JSON payload
        file_obj = request.FILES.get('file')
        json_payload = request.data.get('payload') # Alternative for raw JSON copy-paste testing

        if not file_obj and not json_payload:
            return Response(
                {"error": "Please provide an uploaded 'file' or inline 'payload'."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Standard file name resolver
        file_name = file_obj.name if file_obj else f"raw_payload_{uuid.uuid4().hex[:8]}.json"

        # Initialize Raw Batch entry
        batch = RawIngestionBatch.objects.create(
            organization=org,
            source_type=source_type,
            file_name=file_name,
            uploaded_by=request.user if request.user.is_authenticated else None,
            status='PROCESSING'
        )

        try:
            # Read input content string
            if file_obj:
                raw_text = file_obj.read().decode('utf-8')
            else:
                if isinstance(json_payload, str):
                    raw_text = json_payload
                else:
                    raw_text = json.dumps(json_payload)

            # Route parsing depending on target structure
            with transaction.atomic():
                if source_type == SourceType.SAP_CSV:
                    parse_sap_csv(batch, raw_text)
                elif source_type == SourceType.UTILITY_PORTAL:
                    parse_utility_csv(batch, raw_text)
                elif source_type == SourceType.TRAVEL_JSON:
                    parse_travel_json(batch, raw_text)

            # Re-read to serialize final log updates
            batch.refresh_from_db()
            serializer = RawIngestionBatchSerializer(batch)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except ValidationError as ve:
            batch.status = 'FAILED'
            batch.import_log = f"Validation Error during parsing:\n{str(ve)}"
            batch.save()
            return Response({
                "error": str(ve),
                "batch_id": batch.id,
                "status": batch.status,
                "import_log": batch.import_log
            }, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            batch.status = 'FAILED'
            batch.import_log = f"Fatal system error during ingestion processing:\n{str(e)}"
            batch.save()
            return Response({
                "error": "Parser failed to parse source dataset.",
                "details": str(e),
                "batch_id": batch.id,
                "status": batch.status,
                "import_log": batch.import_log
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class WorkspaceEmissionListView(generics.ListAPIView):
    """
    Filtered workspace queue representing active tables for analysts.
    Enforces strict multi-tenancy parameters.
    """
    serializer_class = NormalizedEmissionRowSerializer

    def get_queryset(self):
        org = get_tenant_organization(self.request)
        queryset = NormalizedEmissionRow.objects.filter(organization=org).select_related('batch')
        
        # Tabs classification filter
        status_param = self.request.query_params.get('status')
        if status_param in ReviewStatus.values:
            queryset = queryset.filter(status=status_param)
            
        return queryset


class EmissionRowActionView(APIView):
    """
    Interactive endpoint for individual ESG entries: Handles Review State Machine transitions
    with strict audit trailing.
    """
    def get_object(self, pk, org):
        try:
            return NormalizedEmissionRow.objects.get(pk=pk, organization=org)
        except (NormalizedEmissionRow.DoesNotExist, ValidationError):
            raise Http404

    def post(self, request, pk, action, *args, **kwargs):
        try:
            org = get_tenant_organization(request)
        except ValidationError as ve:
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)

        row = self.get_object(pk, org)
        user = request.user if request.user.is_authenticated else None
        notes = request.data.get('reviewer_notes', '')

        try:
            with transaction.atomic():
                if action == 'approve':
                    row.transition_to(ReviewStatus.APPROVED, user, notes)
                elif action == 'flag':
                    if not notes:
                        return Response({"error": "A review note is required to flag records manually."}, status=status.HTTP_400_BAD_REQUEST)
                    row.transition_to(ReviewStatus.FLAGGED, user, notes)
                elif action == 'lock':
                    row.transition_to(ReviewStatus.LOCKED_FOR_AUDIT, user, notes)
                else:
                    return Response({"error": "Invalid workspace action. Choose approve, flag, or lock."}, status=status.HTTP_400_BAD_REQUEST)

            serializer = NormalizedEmissionRowSerializer(row)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except ValidationError as ve:
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": "State transition failed", "details": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
