from django.urls import path
from .views import DataIngestionView, WorkspaceEmissionListView, EmissionRowActionView

urlpatterns = [
    path('ingest/', DataIngestionView.as_view(), name='esg-ingest'),
    path('workspace/rows/', WorkspaceEmissionListView.as_view(), name='esg-workspace-list'),
    path('workspace/rows/<uuid:pk>/<str:action>/', EmissionRowActionView.as_view(), name='esg-row-action'),
]
