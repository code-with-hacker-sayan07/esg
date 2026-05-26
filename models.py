from django.db import models
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.utils.timezone import now
import uuid

class Organization(models.Model):
    """
    Core Tenant model ensuring strict data isolation across the enterprise engine.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class SourceType(models.TextChoices):
    SAP_CSV = 'SAP_CSV', 'SAP Fuel & Procurement'
    UTILITY_PORTAL = 'UTILITY_PORTAL', 'Utility Electricity Portal'
    TRAVEL_JSON = 'TRAVEL_JSON', 'Corporate Travel Platform'


class BatchStatus(models.TextChoices):
    PROCESSING = 'PROCESSING', 'Processing'
    COMPLETED = 'COMPLETED', 'Completed'
    FAILED = 'FAILED', 'Failed'


class RawIngestionBatch(models.Model):
    """
    Tracks metadata, source type, and execution outcome of files/payloads ingested.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name='batches')
    source_type = models.CharField(max_length=50, choices=SourceType.choices)
    file_name = models.CharField(max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    status = models.CharField(max_length=50, choices=BatchStatus.choices, default=BatchStatus.PROCESSING)
    import_log = models.TextField(blank=True, default="")

    def __str__(self):
        return f"{self.source_type} Ingestion - {self.file_name} ({self.status})"


class EmissionScope(models.TextChoices):
    SCOPE_1 = 'SCOPE_1', 'Scope 1 (Direct)'
    SCOPE_2 = 'SCOPE_2', 'Scope 2 (Indirect - Purchased Electricity)'
    SCOPE_3 = 'SCOPE_3', 'Scope 3 (Other Indirect - Value Chain)'


class ReviewStatus(models.TextChoices):
    PENDING_REVIEW = 'PENDING_REVIEW', 'Pending Review'
    FLAGGED = 'FLAGGED', 'Flagged/Suspicious'
    APPROVED = 'APPROVED', 'Approved'
    LOCKED_FOR_AUDIT = 'LOCKED_FOR_AUDIT', 'Locked for Audit'


class NormalizedEmissionRow(models.Model):
    """
    The normalized emissions entry representing a verified carbon footprint unit.
    State Machine protects updates when locked.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name='emissions')
    batch = models.ForeignKey(RawIngestionBatch, on_delete=models.CASCADE, related_name='rows')
    
    # State tracking
    status = models.CharField(
        max_length=50, 
        choices=ReviewStatus.choices, 
        default=ReviewStatus.PENDING_REVIEW
    )
    scope = models.CharField(max_length=50, choices=EmissionScope.choices)
    source_identifier = models.CharField(max_length=255, help_text="Unique mapping key from source systems")
    activity_date = models.DateField()
    
    # Raw lineage & payload details
    raw_data = models.JSONField(help_text="Original raw line/record input dict")
    
    # Normalized metrics
    normalized_quantity = models.DecimalField(max_digits=18, decimal_places=4)
    normalized_unit = models.CharField(max_length=20, help_text="Standardized to L, KG, or KWH")
    normalized_co2e_kg = models.DecimalField(max_digits=18, decimal_places=4)
    cost = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    
    # Validation & flagging details
    flagged_reason = models.TextField(null=True, blank=True)
    reviewer_notes = models.TextField(null=True, blank=True)
    
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.scope} | {self.source_identifier} | {self.normalized_co2e_kg} kg CO2e"

    def transition_to(self, new_status, user, notes=None):
        """
        Defensive state machine transition logic. Prevents any modifications 
        if locked for audit unless fully authorized.
        """
        if self.status == ReviewStatus.LOCKED_FOR_AUDIT:
            raise ValidationError("This row is locked for external audit and cannot be modified.")
        
        old_status = self.status
        self.status = new_status
        if notes:
            self.reviewer_notes = notes
        
        self.save()
        
        # Auto log change in append-only AuditLog
        AuditLog.objects.create(
            organization=self.organization,
            normalized_row=self,
            action=AuditAction.REVIEW_STATUS_CHANGE,
            old_value={"status": old_status},
            new_value={"status": new_status, "reviewer_notes": notes},
            changed_by=user
        )


class AuditAction(models.TextChoices):
    CREATE = 'CREATE', 'Inception Ingestion'
    REVIEW_STATUS_CHANGE = 'REVIEW_STATUS_CHANGE', 'Review Status Changed'
    ROW_EDIT = 'ROW_EDIT', 'Field Value Correction'
    LOCK = 'LOCK', 'External Audit Lock'


class AuditLog(models.Model):
    """
    Append-only audit trail capturing administrative modifications.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name='audit_logs')
    normalized_row = models.ForeignKey(NormalizedEmissionRow, on_delete=models.CASCADE, related_name='audit_history')
    action = models.CharField(max_length=50, choices=AuditAction.choices)
    old_value = models.JSONField(null=True, blank=True)
    new_value = models.JSONField(null=True, blank=True)
    changed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.action} on {self.normalized_row.id} by {self.changed_by} at {self.timestamp}"
