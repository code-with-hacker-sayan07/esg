from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    Organization, RawIngestionBatch, NormalizedEmissionRow, AuditLog, 
    SourceType, EmissionScope, ReviewStatus
)

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ['id', 'name', 'created_at']


class RawIngestionBatchSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    uploaded_by = UserSerializer(read_only=True)

    class Meta:
        model = RawIngestionBatch
        fields = [
            'id', 'organization', 'source_type', 'file_name', 
            'uploaded_at', 'uploaded_by', 'status', 'import_log'
        ]


class AuditLogSerializer(serializers.ModelSerializer):
    changed_by = UserSerializer(read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'action', 'old_value', 'new_value', 'changed_by', 'timestamp']


class NormalizedEmissionRowSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    batch = RawIngestionBatchSerializer(read_only=True)
    audit_history = AuditLogSerializer(many=True, read_only=True)
    scope_display = serializers.CharField(source='get_scope_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = NormalizedEmissionRow
        fields = [
            'id', 'organization', 'batch', 'status', 'status_display',
            'scope', 'scope_display', 'source_identifier', 'activity_date',
            'raw_data', 'normalized_quantity', 'normalized_unit',
            'normalized_co2e_kg', 'cost', 'flagged_reason',
            'reviewer_notes', 'updated_at', 'audit_history'
        ]
        read_only_fields = [
            'id', 'organization', 'batch', 'scope', 'source_identifier',
            'activity_date', 'raw_data', 'normalized_quantity',
            'normalized_unit', 'normalized_co2e_kg', 'flagged_reason',
            'updated_at', 'audit_history'
        ]
