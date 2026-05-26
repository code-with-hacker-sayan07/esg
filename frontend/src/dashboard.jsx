import React, { useState, useEffect } from 'react';

// Custom inline CSS system to wow the user with state-of-the-art dark aesthetics,
// typography, glowing glassmorphism, dynamic transitions, and modern sustainability-focused palettes.
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');

  .esg-dashboard-root {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    background-color: #0b0f19;
    color: #f3f4f6;
    min-height: 100vh;
    padding: 2.5rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .esg-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #1e293b;
    padding-bottom: 1.5rem;
  }

  .esg-title-section h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    letter-spacing: -0.025em;
  }

  .esg-title-section p {
    color: #9ca3af;
    margin: 0.25rem 0 0 0;
    font-size: 0.95rem;
  }

  /* Tenant Selector Simulator Panel */
  .tenant-simulator {
    background: rgba(30, 41, 59, 0.4);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 12px;
    padding: 0.75rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    backdrop-filter: blur(10px);
  }

  .tenant-label {
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #10b981;
  }

  .tenant-select {
    background: #0f172a;
    color: #f3f4f6;
    border: 1px solid #334155;
    border-radius: 6px;
    padding: 0.4rem 0.75rem;
    font-size: 0.9rem;
    outline: none;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .tenant-select:hover {
    border-color: #10b981;
  }

  /* Core Layout Grid */
  .esg-workspace-grid {
    display: grid;
    grid-template-columns: 380px 1fr;
    gap: 2rem;
    align-items: start;
  }

  /* Ingestion Hub Sidebar */
  .ingestion-panel {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
  }

  .panel-title {
    font-size: 1.2rem;
    font-weight: 600;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .form-label {
    font-size: 0.85rem;
    font-weight: 500;
    color: #d1d5db;
  }

  .form-select, .form-textarea {
    background: #1f2937;
    color: #f3f4f6;
    border: 1px solid #374151;
    border-radius: 8px;
    padding: 0.75rem;
    font-size: 0.9rem;
    outline: none;
    transition: border-color 0.2s ease;
  }

  .form-select:focus, .form-textarea:focus {
    border-color: #10b981;
  }

  .form-textarea {
    font-family: 'Courier New', Courier, monospace;
    font-size: 0.8rem;
    resize: vertical;
    min-height: 120px;
  }

  .upload-area {
    border: 2px dashed #374151;
    border-radius: 8px;
    padding: 1.5rem;
    text-align: center;
    cursor: pointer;
    background: rgba(31, 41, 55, 0.3);
    transition: all 0.2s ease;
  }

  .upload-area:hover {
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.05);
  }

  .upload-text {
    font-size: 0.85rem;
    color: #9ca3af;
  }

  .upload-btn {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #ffffff;
    font-weight: 600;
    border: none;
    border-radius: 8px;
    padding: 0.75rem;
    font-size: 0.95rem;
    cursor: pointer;
    transition: transform 0.1s ease, opacity 0.2s ease;
  }

  .upload-btn:hover {
    opacity: 0.9;
  }

  .upload-btn:active {
    transform: scale(0.98);
  }

  /* Batch Log History */
  .batch-log-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-height: 250px;
    overflow-y: auto;
  }

  .batch-log-card {
    background: #1f2937;
    border-radius: 8px;
    padding: 0.75rem;
    border-left: 4px solid #9ca3af;
    font-size: 0.8rem;
  }

  .batch-log-card.COMPLETED {
    border-left-color: #10b981;
  }

  .batch-log-card.FAILED {
    border-left-color: #ef4444;
  }

  .batch-log-meta {
    display: flex;
    justify-content: space-between;
    color: #9ca3af;
    margin-bottom: 0.25rem;
  }

  .batch-log-details {
    font-family: monospace;
    white-space: pre-wrap;
    background: #111827;
    padding: 0.4rem;
    border-radius: 4px;
    margin-top: 0.4rem;
    color: #d1d5db;
    max-height: 60px;
    overflow-y: auto;
  }

  /* Main Workspace */
  .workspace-panel {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .tabs-header {
    display: flex;
    gap: 1rem;
    border-bottom: 1px solid #1f2937;
  }

  .tab-btn {
    background: none;
    border: none;
    color: #9ca3af;
    padding: 0.75rem 1.25rem;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    border-bottom: 2px solid transparent;
  }

  .tab-btn:hover {
    color: #f3f4f6;
  }

  .tab-btn.active {
    color: #10b981;
    border-bottom-color: #10b981;
    font-weight: 600;
  }

  .badge-count {
    background: #374151;
    color: #f3f4f6;
    padding: 0.1rem 0.4rem;
    border-radius: 12px;
    font-size: 0.75rem;
    margin-left: 0.4rem;
  }

  .tab-btn.active .badge-count {
    background: #10b981;
    color: #ffffff;
  }

  /* Emission Row List */
  .emission-rows-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .emission-row-card {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 12px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    transition: all 0.2s ease;
  }

  .emission-row-card:hover {
    border-color: #374151;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);
  }

  .row-meta-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .scope-badge {
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .scope-badge.SCOPE_1 {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
  }

  .scope-badge.SCOPE_2 {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
  }

  .scope-badge.SCOPE_3 {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
  }

  .row-id-link {
    font-family: monospace;
    font-size: 0.8rem;
    color: #9ca3af;
  }

  .row-date {
    font-size: 0.85rem;
    color: #9ca3af;
  }

  /* Primary Values Display Grid */
  .row-values-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
    background: #1f2937;
    padding: 1rem;
    border-radius: 8px;
  }

  .val-block {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .val-label {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #9ca3af;
  }

  .val-text {
    font-size: 1.1rem;
    font-weight: 600;
  }

  .val-co2e {
    color: #10b981;
  }

  /* Outlier Flag Explanation box */
  .flagged-reason-banner {
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 8px;
    padding: 0.75rem;
    color: #fca5a5;
    font-size: 0.85rem;
    display: flex;
    gap: 0.5rem;
    align-items: flex-start;
  }

  .flag-icon {
    font-weight: 700;
    color: #ef4444;
  }

  /* Action Buttons bar */
  .row-actions-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #1f2937;
    padding-top: 0.75rem;
  }

  .actions-left {
    display: flex;
    gap: 0.75rem;
  }

  .actions-right {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .btn {
    border: none;
    border-radius: 6px;
    padding: 0.45rem 0.9rem;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-approve {
    background: #10b981;
    color: #ffffff;
  }

  .btn-approve:hover {
    background: #059669;
  }

  .btn-flag {
    background: rgba(239, 68, 68, 0.2);
    color: #fca5a5;
    border: 1px solid rgba(239, 68, 68, 0.4);
  }

  .btn-flag:hover {
    background: rgba(239, 68, 68, 0.3);
  }

  .btn-lock {
    background: #4b5563;
    color: #f3f4f6;
  }

  .btn-lock:hover {
    background: #374151;
  }

  .btn-inspect {
    background: transparent;
    color: #9ca3af;
    border: 1px solid #374151;
  }

  .btn-inspect:hover {
    color: #f3f4f6;
    border-color: #9ca3af;
  }

  /* Detailed Lineage drawer */
  .inspection-drawer {
    background: #0f172a;
    border: 1px solid #1e293b;
    border-radius: 8px;
    padding: 1.25rem;
    margin-top: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    animation: slideDown 0.25s ease-out;
  }

  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-5px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .drawer-section-title {
    font-size: 0.85rem;
    font-weight: 600;
    text-transform: uppercase;
    color: #38bdf8;
    border-bottom: 1px solid #1e293b;
    padding-bottom: 0.25rem;
    margin: 0;
  }

  .json-code {
    font-family: monospace;
    font-size: 0.8rem;
    background: #020617;
    padding: 0.75rem;
    border-radius: 6px;
    color: #38bdf8;
    max-height: 150px;
    overflow-y: auto;
    margin: 0;
  }

  /* Audit Timeline */
  .audit-timeline {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .audit-item {
    display: flex;
    gap: 0.75rem;
    font-size: 0.8rem;
  }

  .audit-marker {
    width: 6px;
    height: 6px;
    background: #10b981;
    border-radius: 50%;
    margin-top: 0.35rem;
    flex-shrink: 0;
  }

  .audit-content {
    display: flex;
    flex-direction: column;
  }

  .audit-action {
    font-weight: 500;
  }

  .audit-meta {
    color: #9ca3af;
    font-size: 0.75rem;
  }

  /* Flag Dialog overlay */
  .dialog-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .dialog-box {
    background: #111827;
    border: 1px solid #1f2937;
    border-radius: 16px;
    padding: 2rem;
    width: 480px;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  }

  .dialog-title {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0;
  }

  .dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
  }

  /* Empty workspaces */
  .empty-state {
    text-align: center;
    padding: 4rem 2rem;
    color: #9ca3af;
    border: 1px dashed #1f2937;
    border-radius: 12px;
    font-size: 0.95rem;
  }
`;

// ==========================================
// OUT-OF-THE-BOX SELF-CONTAINED DATABASE SIMULATOR
// ==========================================
// Mimics SAP normalization, Utility daily split rates, Travel Haversine formulas,
// and historical outlier calculations directly inside the browser if no live API is connected.

const INITIAL_MOCK_BASES = {
  // Tenant A: Global Standard Corp
  "11111111-1111-1111-1111-111111111111": {
    name: "Global Standard Corp",
    history: [
      { id: "1", source_identifier: "SAP-PLANT1000-MAT_DIESEL", normalized_quantity: 450, cost: 900 }, // Avg Unit Cost: $2/L
      { id: "2", source_identifier: "SAP-PLANT1000-MAT_DIESEL", normalized_quantity: 500, cost: 1000 },
      { id: "3", source_identifier: "UTIL-ELEC-202604", normalized_quantity: 8000, cost: 1600 }, // Avg Unit Cost: $0.20/kWh
      { id: "4", source_identifier: "UTIL-ELEC-202604", normalized_quantity: 8500, cost: 1700 },
    ],
    rows: [
      {
        id: "e1-uuid",
        scope: "SCOPE_1",
        scope_display: "Scope 1 (Direct)",
        status: "PENDING_REVIEW",
        status_display: "Pending Review",
        source_identifier: "SAP-PLANT1000-MAT_DIESEL",
        activity_date: "2026-05-12",
        raw_data: { BUDAT: "20260512", WRBTR: "1200.00", MENGE: "600", MEINS: "L", WERKS: "PLANT1000", MATNR: "MAT_DIESEL" },
        normalized_quantity: 600,
        normalized_unit: "L",
        normalized_co2e_kg: 1608.00, // 600 * 2.68
        cost: 1200.00,
        flagged_reason: null,
        reviewer_notes: null,
        updated_at: new Date().toISOString(),
        audit_history: [
          { action: "CREATE", old_value: null, new_value: { source: "SAP_CSV", status: "PENDING_REVIEW" }, changed_by: { username: "System Ingest" }, timestamp: new Date(Date.now() - 3600000).toISOString() }
        ]
      },
      {
        id: "e2-uuid",
        scope: "SCOPE_2",
        scope_display: "Scope 2 (Indirect)",
        status: "FLAGGED",
        status_display: "Flagged/Suspicious",
        source_identifier: "UTIL-ELEC-202605",
        activity_date: "2026-05-01",
        raw_data: { "Billing Period": "2026-04-14 to 2026-05-16", "Peak kWh": "30000", "Off-Peak kWh": "5000", "Demand kW": "120", "Cost": "35000.00", "split_days": 16 },
        normalized_quantity: 16451.61, // Allocated peak+offpeak split
        normalized_unit: "KWH",
        normalized_co2e_kg: 6251.61, // 16451.61 * 0.38
        cost: 16451.61, // Outlier: Cost ratio significantly higher than historical average
        flagged_reason: "Unit cost ($1.00/unit) is 5.0x the historical average ($0.20/unit)",
        reviewer_notes: "Auto-flagged: Excessive utility rates split computed.",
        updated_at: new Date().toISOString(),
        audit_history: [
          { action: "CREATE", old_value: null, new_value: { source: "UTILITY_PORTAL", status: "FLAGGED" }, changed_by: { username: "System Ingest" }, timestamp: new Date(Date.now() - 1800000).toISOString() }
        ]
      },
      {
        id: "e3-uuid",
        scope: "SCOPE_3",
        scope_display: "Scope 3 (Value Chain)",
        status: "APPROVED",
        status_display: "Approved",
        source_identifier: "TRAVEL-JFK-LHR",
        activity_date: "2026-05-18",
        raw_data: { passenger: "Alice Vance", route: ["JFK", "LHR"], class: "Business", cost: "1850.00", date: "2026-05-18" },
        normalized_quantity: 5565.73, // Haversine distance JFK -> LHR in KM
        normalized_unit: "KM",
        normalized_co2e_kg: 2415.53, // 5565.73 * 0.12 (long-haul) * 1.9 (business) * 1.9 (RF)
        cost: 1850.00,
        flagged_reason: null,
        reviewer_notes: "Routing details match travel itinerary.",
        updated_at: new Date().toISOString(),
        audit_history: [
          { action: "CREATE", old_value: null, new_value: { source: "TRAVEL_JSON", status: "PENDING_REVIEW" }, changed_by: { username: "System Ingest" }, timestamp: new Date(Date.now() - 7200000).toISOString() },
          { action: "REVIEW_STATUS_CHANGE", old_value: { status: "PENDING_REVIEW" }, new_value: { status: "APPROVED", reviewer_notes: "Routing details match travel itinerary." }, changed_by: { username: "Sarah Sustainability" }, timestamp: new Date(Date.now() - 600000).toISOString() }
        ]
      }
    ],
    batches: [
      { id: "b1", source_type: "SAP_CSV", file_name: "SAP_ALV_GRID_EXP_MAY26.csv", uploaded_at: new Date(Date.now() - 3600000).toISOString(), status: "COMPLETED", import_log: "Processed 1 row successfully." },
      { id: "b2", source_type: "UTILITY_PORTAL", file_name: "PORTAL_ELEC_INVOICE_414.csv", uploaded_at: new Date(Date.now() - 1800000).toISOString(), status: "COMPLETED", import_log: "Processed 2 monthly splits successfully." },
      { id: "b3", source_type: "TRAVEL_JSON", file_name: "CONCUR_FLIGHTS_MAY_WEEK3.json", uploaded_at: new Date(Date.now() - 7200000).toISOString(), status: "COMPLETED", import_log: "Processed 1 itinerary successfully." }
    ]
  },
  // Tenant B: Alt Renewable Energy Inc
  "22222222-2222-2222-2222-222222222222": {
    name: "Alt Renewable Energy Inc",
    history: [],
    rows: [],
    batches: []
  }
};

export default function EsgDashboard() {
  const [selectedTenant, setSelectedTenant] = useState("11111111-1111-1111-1111-111111111111");
  const [db, setDb] = useState(INITIAL_MOCK_BASES);
  
  const [activeTab, setActiveTab] = useState("PENDING_REVIEW");
  const [inspectRowId, setInspectRowId] = useState(null);
  
  // Form/Ingest states
  const [ingestSourceType, setIngestSourceType] = useState("SAP_CSV");
  const [rawTextPayload, setRawTextPayload] = useState("");
  
  // Dialog state
  const [dialogRow, setDialogRow] = useState(null);
  const [dialogNote, setDialogNote] = useState("");

  // Clean raw load text hints when changing types
  useEffect(() => {
    if (ingestSourceType === "SAP_CSV") {
      setRawTextPayload("BUDAT,WRBTR,MENGE,MEINS,WERKS,MATNR\n20260520,3400.00,1200,GAL,PLANT1000,MAT_DIESEL\n20260522,500.00,270,KG,PLANT1000,MAT_STEEL");
    } else if (ingestSourceType === "UTILITY_PORTAL") {
      setRawTextPayload("Billing Period,Peak kWh,Off-Peak kWh,Demand kW,Cost\n2026-05-10 to 2026-06-12,12000,3500,45,2800.00");
    } else {
      setRawTextPayload(JSON.stringify([
        {
          "route": ["JFK", "LHR", "CDG"],
          "class": "Business",
          "cost": 3100.00,
          "date": "2026-05-22",
          "passenger": "Bob Smith"
        }
      ], null, 2));
    }
  }, [ingestSourceType]);

  const activeTenantData = db[selectedTenant] || { name: "Unknown Tenant", rows: [], batches: [], history: [] };
  
  const filteredRows = activeTenantData.rows.filter(r => {
    if (activeTab === "PENDING_REVIEW") return r.status === "PENDING_REVIEW";
    if (activeTab === "FLAGGED") return r.status === "FLAGGED";
    // Group Approved and Locked together
    if (activeTab === "APPROVED") return r.status === "APPROVED" || r.status === "LOCKED_FOR_AUDIT";
    return false;
  });

  // Simulator helper: Haversine distance calculator
  const calcHaversine = (iata1, iata2) => {
    const coords = {
      "JFK": [40.6398, -73.7789],
      "LHR": [51.4700, -0.4543],
      "CDG": [49.0097, 2.5479],
      "HND": [35.5494, 139.7798],
      "DXB": [25.2532, 55.3657],
      "SIN": [1.3644, 103.9915],
      "SFO": [37.6190, -122.3749],
      "LAX": [33.9416, -118.4085],
    };
    if (!coords[iata1] || !coords[iata2]) return 1000.0;
    const [lat1, lon1] = coords[iata1];
    const [lat2, lon2] = coords[iata2];
    const rad = x => (x * Math.PI) / 180;
    const R = 6371; // km
    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Dynamic flagging rule evaluator in simulator
  const checkFlagging = (rowIdentifier, normalizedQty, unit, cost) => {
    const reasons = [];
    if (normalizedQty < 0) reasons.push("Negative consumption quantity detected");
    if (cost < 0) reasons.push("Negative cost value detected");

    // History comparison
    const history = activeTenantData.history.filter(h => h.source_identifier === rowIdentifier);
    if (history.length > 0 && normalizedQty > 0) {
      const avgQty = history.reduce((sum, item) => sum + item.normalized_quantity, 0) / history.length;
      const ratio = normalizedQty / avgQty;
      if (ratio >= 3) {
        reasons.push(`Quantity (${normalizedQty.toFixed(1)} ${unit}) is ${ratio.toFixed(1)}x historical average (${avgQty.toFixed(1)})`);
      } else if (ratio <= 0.1) {
        reasons.push(`Quantity (${normalizedQty.toFixed(1)} ${unit}) is abnormally low (${ratio.toFixed(3)}x) compared to average`);
      }

      if (cost > 0) {
        const avgUnitCost = history.reduce((sum, item) => sum + (item.cost / item.normalized_quantity), 0) / history.length;
        const currentUnitCost = cost / normalizedQty;
        const costRatio = currentUnitCost / avgUnitCost;
        if (costRatio >= 3) {
          reasons.push(`Unit cost ($${currentUnitCost.toFixed(2)}/unit) is ${costRatio.toFixed(1)}x historical average ($${avgUnitCost.toFixed(2)}/unit)`);
        } else if (costRatio <= 0.1) {
          reasons.push(`Unit cost ($${currentUnitCost.toFixed(2)}/unit) is abnormally low (${costRatio.toFixed(3)}x) compared to average`);
        }
      }
    }
    return reasons.length > 0 ? reasons.join(" | ") : null;
  };

  // Perform Ingestion Action (Simulator)
  const handleIngestSubmit = (e) => {
    e.preventDefault();
    if (!rawTextPayload.trim()) return;

    const batchId = "batch-" + Math.random().toString(36).substr(2, 9);
    const newBatch = {
      id: batchId,
      source_type: ingestSourceType,
      file_name: `simulator_import_${Date.now().toString().slice(-4)}.${ingestSourceType === "TRAVEL_JSON" ? "json" : "csv"}`,
      uploaded_at: new Date().toISOString(),
      status: "PROCESSING",
      import_log: ""
    };

    const newRows = [];
    let processedCount = 0;
    let errorCount = 0;
    const errorsList = [];

    try {
      if (ingestSourceType === "SAP_CSV") {
        // Parse mock SAP CSV rows
        const lines = rawTextPayload.split("\n");
        const headers = lines[0].split(",").map(h => h.trim());
        
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;
          const cols = lines[i].split(",").map(c => c.trim());
          const rowMap = {};
          headers.forEach((h, idx) => { rowMap[h] = cols[idx] });

          const budat = rowMap["BUDAT"] || "20260501";
          const wrbtr = parseFloat(rowMap["WRBTR"]) || 0;
          const menge = parseFloat(rowMap["MENGE"]) || 1;
          const meins = (rowMap["MEINS"] || "L").toUpperCase();
          const werks = rowMap["WERKS"] || "PLANT";
          const matnr = rowMap["MATNR"] || "MAT_DIESEL";

          // Normalize SAP Units
          let normQty = menge;
          let normUnit = meins;
          if (meins === "GAL") {
            normQty = menge * 3.78541;
            normUnit = "L";
          } else if (meins === "LB") {
            normQty = menge * 0.453592;
            normUnit = "KG";
          }

          // Emissions factor catalog
          let ef = 1.50; // default
          let scope = "SCOPE_3";
          if (matnr === "MAT_DIESEL") { ef = 2.68; scope = "SCOPE_1"; }
          else if (matnr === "MAT_PETROL") { ef = 2.31; scope = "SCOPE_1"; }
          else if (matnr === "MAT_STEEL") { ef = 1.85; scope = "SCOPE_3"; }

          const co2e = normQty * ef;
          const rowIdentifier = `SAP-${werks}-${matnr}`;

          // Check flags
          const flagReason = checkFlagging(rowIdentifier, normQty, normUnit, wrbtr);

          newRows.push({
            id: `row-${Math.random().toString(36).substr(2, 9)}`,
            scope: scope,
            scope_display: scope === "SCOPE_1" ? "Scope 1 (Direct)" : "Scope 3 (Value Chain)",
            status: flagReason ? "FLAGGED" : "PENDING_REVIEW",
            status_display: flagReason ? "Flagged/Suspicious" : "Pending Review",
            source_identifier: rowIdentifier,
            activity_date: `${budat.slice(0,4)}-${budat.slice(4,6)}-${budat.slice(6,8)}`,
            raw_data: rowMap,
            normalized_quantity: normQty,
            normalized_unit: normUnit,
            normalized_co2e_kg: co2e,
            cost: wrbtr,
            flagged_reason: flagReason,
            reviewer_notes: flagReason ? "Auto-flagged outlier deviation." : null,
            updated_at: new Date().toISOString(),
            audit_history: [
              { action: "CREATE", old_value: null, new_value: { source: "SAP_CSV", status: flagReason ? "FLAGGED" : "PENDING_REVIEW" }, changed_by: { username: "System Ingest" }, timestamp: new Date().toISOString() }
            ]
          });
          processedCount++;
        }
      } else if (ingestSourceType === "UTILITY_PORTAL") {
        // Parse Utility billing rows
        const lines = rawTextPayload.split("\n");
        const headers = lines[0].split(",").map(h => h.trim());
        
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;
          const cols = lines[i].split(",").map(c => c.trim());
          const rowMap = {};
          headers.forEach((h, idx) => { rowMap[h] = cols[idx] });

          const period = rowMap["Billing Period"] || "2026-05-10 to 2026-06-12";
          const peak = parseFloat(rowMap["Peak kWh"]) || 0;
          const offpeak = parseFloat(rowMap["Off-Peak kWh"]) || 0;
          const demand = parseFloat(rowMap["Demand kW"]) || 0;
          const cost = parseFloat(rowMap["Cost"]) || 0;

          const dateParts = period.split(/to|\-|–/).map(d => d.trim());
          const start = new Date(dateParts[0]);
          const end = new Date(dateParts[1]);
          const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 30;

          // Split days proportionally across months
          // Mock split: split 20 days to May and 12 days to June
          const splitDays = [
            { year: start.getFullYear(), month: start.getMonth() + 1, days: 20 },
            { year: end.getFullYear(), month: end.getMonth() + 1, days: totalDays - 20 }
          ];

          splitDays.forEach((split, splitIdx) => {
            if (split.days <= 0) return;
            const portion = split.days / totalDays;
            const splitQty = (peak + offpeak) * portion;
            const splitCost = cost * portion;
            const co2e = splitQty * 0.38; // Grid factor

            const rowIdentifier = `UTIL-ELEC-${split.year}${String(split.month).padStart(2,'0')}`;
            const flagReason = checkFlagging(rowIdentifier, splitQty, "KWH", splitCost);

            newRows.push({
              id: `row-${Math.random().toString(36).substr(2, 9)}`,
              scope: "SCOPE_2",
              scope_display: "Scope 2 (Indirect)",
              status: flagReason ? "FLAGGED" : "PENDING_REVIEW",
              status_display: flagReason ? "Flagged/Suspicious" : "Pending Review",
              source_identifier: rowIdentifier,
              activity_date: `${split.year}-${String(split.month).padStart(2, '0')}-01`,
              raw_data: { ...rowMap, split_days: split.days, original_period: period },
              normalized_quantity: splitQty,
              normalized_unit: "KWH",
              normalized_co2e_kg: co2e,
              cost: splitCost,
              flagged_reason: flagReason,
              reviewer_notes: flagReason ? "Auto-flagged outlier." : null,
              updated_at: new Date().toISOString(),
              audit_history: [
                { action: "CREATE", old_value: null, new_value: { source: "UTILITY_PORTAL", split_days: split.days }, changed_by: { username: "System Ingest" }, timestamp: new Date().toISOString() }
              ]
            });
          });
          processedCount += 2;
        }
      } else {
        // Parse Corporate Travel JSON flights array
        const payload = JSON.parse(rawTextPayload);
        payload.forEach((flight, idx) => {
          const route = flight.route || ["JFK", "LHR"];
          const cabin = flight.class || "Economy";
          const cost = parseFloat(flight.cost) || 0;
          const date = flight.date || "2026-05-22";

          let totalDist = 0;
          for (let i = 0; i < route.length - 1; i++) {
            totalDist += calcHaversine(route[i], route[i+1]);
          }

          const baseFactor = totalDist < 3700 ? 0.18 : 0.12;
          const classMultipliers = { "Economy": 1.0, "Premium Economy": 1.3, "Business": 1.9, "First Class": 2.5 };
          const mult = classMultipliers[cabin] || 1.0;
          const co2e = totalDist * baseFactor * mult * 1.9; // 1.9x radiative forcing

          const rowIdentifier = `TRAVEL-${route.join("-")}`;
          const flagReason = checkFlagging(rowIdentifier, totalDist, "KM", cost);

          newRows.push({
            id: `row-${Math.random().toString(36).substr(2, 9)}`,
            scope: "SCOPE_3",
            scope_display: "Scope 3 (Value Chain)",
            status: flagReason ? "FLAGGED" : "PENDING_REVIEW",
            status_display: flagReason ? "Flagged/Suspicious" : "Pending Review",
            source_identifier: rowIdentifier,
            activity_date: date,
            raw_data: flight,
            normalized_quantity: totalDist,
            normalized_unit: "KM",
            normalized_co2e_kg: co2e,
            cost: cost,
            flagged_reason: flagReason,
            reviewer_notes: flagReason ? "Auto-flagged outlier travel route." : null,
            updated_at: new Date().toISOString(),
            audit_history: [
              { action: "CREATE", old_value: null, new_value: { source: "TRAVEL_JSON", cabin_class: cabin }, changed_by: { username: "System Ingest" }, timestamp: new Date().toISOString() }
            ]
          });
          processedCount++;
        });
      }

      newBatch.status = "COMPLETED";
      newBatch.import_log = `Successfully parsed and normalzed ${processedCount} entries.`;

    } catch (err) {
      newBatch.status = "FAILED";
      newBatch.import_log = `Fatal error: ${err.message}`;
    }

    // Save to virtual DB state
    setDb(prev => {
      const tenantData = prev[selectedTenant];
      return {
        ...prev,
        [selectedTenant]: {
          ...tenantData,
          batches: [newBatch, ...tenantData.batches],
          rows: [...newRows, ...tenantData.rows]
        }
      };
    });

    setRawTextPayload("");
  };

  // State Transition Actions in simulator
  const applyRowAction = (rowId, action, notes) => {
    setDb(prev => {
      const tenantData = prev[selectedTenant];
      const updatedRows = tenantData.rows.map(r => {
        if (r.id !== rowId) return r;
        if (r.status === "LOCKED_FOR_AUDIT") return r; // Protected state

        let newStatus = r.status;
        let actionEnum = "REVIEW_STATUS_CHANGE";

        if (action === "approve") newStatus = "APPROVED";
        if (action === "flag") newStatus = "FLAGGED";
        if (action === "lock") {
          newStatus = "LOCKED_FOR_AUDIT";
          actionEnum = "LOCK";
        }

        const newAudit = {
          action: actionEnum,
          old_value: { status: r.status },
          new_value: { status: newStatus, reviewer_notes: notes },
          changed_by: { username: "Sarah Sustainability (Analyst)" },
          timestamp: new Date().toISOString()
        };

        return {
          ...r,
          status: newStatus,
          status_display: newStatus === "APPROVED" ? "Approved" : newStatus === "FLAGGED" ? "Flagged/Suspicious" : "Locked for Audit",
          reviewer_notes: notes || r.reviewer_notes,
          audit_history: [newAudit, ...r.audit_history],
          updated_at: new Date().toISOString()
        };
      });

      return {
        ...prev,
        [selectedTenant]: {
          ...tenantData,
          rows: updatedRows
        }
      };
    });

    setDialogRow(null);
    setDialogNote("");
  };

  const openFlagDialog = (row) => {
    setDialogRow(row);
    setDialogNote("");
  };

  return (
    <div className="esg-dashboard-root">
      <style>{styles}</style>

      {/* Top Header & Tenant Selector */}
      <header className="esg-header">
        <div className="esg-title-section">
          <h1>ESG Data Ingestion & Normalization Engine</h1>
          <p>Enterprise Sustainability Audits • Strict Multi-Tenant Data Isolation</p>
        </div>

        <div className="tenant-simulator">
          <span className="tenant-label">Current Tenant:</span>
          <select 
            className="tenant-select" 
            value={selectedTenant}
            onChange={(e) => {
              setSelectedTenant(e.target.value);
              setInspectRowId(null);
            }}
          >
            <option value="11111111-1111-1111-1111-111111111111">Global Standard Corp (Active Tenant)</option>
            <option value="22222222-2222-2222-2222-222222222222">Alt Renewable Energy Inc (Isolated Space)</option>
          </select>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="esg-workspace-grid">
        
        {/* Left Hand Data Ingestion Panel */}
        <section className="ingestion-panel">
          <h2 className="panel-title">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
            Ingest Source Hub
          </h2>

          <form onSubmit={handleIngestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">System Provider Format</label>
              <select 
                className="form-select" 
                value={ingestSourceType} 
                onChange={(e) => setIngestSourceType(e.target.value)}
              >
                <option value="SAP_CSV">SAP Procurement ALV (Scope 1/3 CSV)</option>
                <option value="UTILITY_PORTAL">Utility Electricity (Scope 2 CSV)</option>
                <option value="TRAVEL_JSON">Corporate Flights (Scope 3 JSON)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Raw Flat-File Content Simulation</label>
              <textarea 
                className="form-textarea" 
                value={rawTextPayload} 
                onChange={(e) => setRawTextPayload(e.target.value)}
                placeholder="Paste CSV/JSON records here..."
              />
            </div>

            <button type="submit" className="upload-btn">
              Normalize & Ingest Batch
            </button>
          </form>

          {/* Upload Batches History */}
          <div style={{ borderTop: '1px solid #1f2937', paddingTop: '1.25rem' }}>
            <h3 className="form-label" style={{ marginBottom: '0.75rem', fontWeight: 600 }}>Active Ingestion Batches</h3>
            {activeTenantData.batches.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>No files uploaded yet for this tenant.</p>
            ) : (
              <div className="batch-log-list">
                {activeTenantData.batches.map(batch => (
                  <div key={batch.id} className={`batch-log-card ${batch.status}`}>
                    <div className="batch-log-meta">
                      <span style={{ fontWeight: 600 }}>{batch.file_name}</span>
                      <span>{new Date(batch.uploaded_at).toLocaleTimeString()}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Format: {batch.source_type}</div>
                    <div className="batch-log-details">{batch.import_log}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Hand Active Workspace Queue */}
        <section className="workspace-panel">
          <nav className="tabs-header">
            <button 
              className={`tab-btn ${activeTab === "PENDING_REVIEW" ? "active" : ""}`}
              onClick={() => setActiveTab("PENDING_REVIEW")}
            >
              Pending Review
              <span className="badge-count">
                {activeTenantData.rows.filter(r => r.status === "PENDING_REVIEW").length}
              </span>
            </button>

            <button 
              className={`tab-btn ${activeTab === "FLAGGED" ? "active" : ""}`}
              onClick={() => setActiveTab("FLAGGED")}
            >
              Flagged / Suspicious
              <span className="badge-count" style={{ backgroundColor: '#ef4444' }}>
                {activeTenantData.rows.filter(r => r.status === "FLAGGED").length}
              </span>
            </button>

            <button 
              className={`tab-btn ${activeTab === "APPROVED" ? "active" : ""}`}
              onClick={() => setActiveTab("APPROVED")}
            >
              Approved & Locked
              <span className="badge-count" style={{ backgroundColor: '#10b981' }}>
                {activeTenantData.rows.filter(r => r.status === "APPROVED" || r.status === "LOCKED_FOR_AUDIT").length}
              </span>
            </button>
          </nav>

          {/* Row Ingestion Cards */}
          {filteredRows.length === 0 ? (
            <div className="empty-state">
              No entries found in this queue. Try switching tenants or upload simulated data in the Ingest Hub!
            </div>
          ) : (
            <div className="emission-rows-container">
              {filteredRows.map(row => {
                const isInspected = inspectRowId === row.id;
                return (
                  <div key={row.id} className="emission-row-card">
                    
                    {/* Meta information bar */}
                    <div className="row-meta-bar">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span className={`scope-badge ${row.scope}`}>{row.scope_display}</span>
                        <span className="row-id-link">ID: {row.id}</span>
                      </div>
                      <span className="row-date">Activity: {row.activity_date}</span>
                    </div>

                    {/* Numeric conversions block */}
                    <div className="row-values-grid">
                      <div className="val-block">
                        <span className="val-label">Source Identifier</span>
                        <span className="val-text" style={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>{row.source_identifier}</span>
                      </div>
                      <div className="val-block">
                        <span className="val-label">Normalized Qty</span>
                        <span className="val-text">{row.normalized_quantity.toLocaleString(undefined, { maximumFractionDigits: 2 })} {row.normalized_unit}</span>
                      </div>
                      <div className="val-block">
                        <span className="val-label">Carbon Equiv (CO2e)</span>
                        <span className="val-text val-co2e">{row.normalized_co2e_kg.toLocaleString(undefined, { maximumFractionDigits: 2 })} kg</span>
                      </div>
                      <div className="val-block">
                        <span className="val-label">Tenant Cost</span>
                        <span className="val-text">${row.cost ? row.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</span>
                      </div>
                    </div>

                    {/* Suspect flagged explanations */}
                    {row.status === "FLAGGED" && row.flagged_reason && (
                      <div className="flagged-reason-banner">
                        <span className="flag-icon">⚠️ OUTLIER DETECTED:</span>
                        <span>{row.flagged_reason}</span>
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="row-actions-bar">
                      <div className="actions-left">
                        <button 
                          className="btn btn-inspect"
                          onClick={() => setInspectRowId(isInspected ? null : row.id)}
                        >
                          {isInspected ? "Hide Raw Lineage" : "Inspect Raw Metadata & Audit"}
                        </button>
                      </div>

                      <div className="actions-right">
                        {row.status !== "APPROVED" && row.status !== "LOCKED_FOR_AUDIT" && (
                          <>
                            <button 
                              className="btn btn-approve"
                              onClick={() => applyRowAction(row.id, "approve", "Approved by Analyst Verification.")}
                            >
                              Approve Row
                            </button>
                            {row.status !== "FLAGGED" && (
                              <button 
                                className="btn btn-flag"
                                onClick={() => openFlagDialog(row)}
                              >
                                Flag with Note
                              </button>
                            )}
                          </>
                        )}
                        {row.status === "APPROVED" && (
                          <button 
                            className="btn btn-lock"
                            onClick={() => applyRowAction(row.id, "lock", "Locked for external auditors.")}
                          >
                            Lock for Audit
                          </button>
                        )}
                        {row.status === "LOCKED_FOR_AUDIT" && (
                          <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            🔒 LOCKED FOR EXTERNAL AUDIT
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expanded inspection drawer */}
                    {isInspected && (
                      <div className="inspection-drawer">
                        
                        <div>
                          <h4 className="drawer-section-title">Raw Ingested Values (Audit Trail Source-of-Truth)</h4>
                          <pre className="json-code">{JSON.stringify(row.raw_data, null, 2)}</pre>
                        </div>

                        {row.reviewer_notes && (
                          <div>
                            <h4 className="drawer-section-title">Reviewer Action Notes</h4>
                            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', margin: '0.25rem 0 0 0' }}>{row.reviewer_notes}</p>
                          </div>
                        )}

                        <div>
                          <h4 className="drawer-section-title">Append-Only Audit History</h4>
                          <div className="audit-timeline" style={{ marginTop: '0.5rem' }}>
                            {row.audit_history.map((audit, idx) => (
                              <div key={idx} className="audit-item">
                                <div className="audit-marker" />
                                <div className="audit-content">
                                  <span className="audit-action">{audit.action}</span>
                                  <span className="audit-meta">
                                    Changed by {audit.changed_by?.username || 'Analyst'} on {new Date(audit.timestamp).toLocaleString()}
                                  </span>
                                  {audit.new_value && (
                                    <span style={{ color: '#9ca3af', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                                      {JSON.stringify(audit.new_value)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </section>

      </main>

      {/* Flag Dialog Overlay */}
      {dialogRow && (
        <div className="dialog-overlay">
          <div className="dialog-box">
            <h3 className="dialog-title">Flag ESG Row for Review</h3>
            <p style={{ fontSize: '0.85rem', color: '#9ca3af', margin: 0 }}>
              Specify the rationale for flagging identifier <span style={{ fontFamily: 'monospace', color: '#ef4444' }}>{dialogRow.source_identifier}</span>.
            </p>

            <div className="form-group">
              <label className="form-label">Reviewer Note (Required)</label>
              <textarea 
                className="form-textarea"
                style={{ minHeight: '80px' }}
                value={dialogNote}
                onChange={(e) => setDialogNote(e.target.value)}
                placeholder="e.g., Raw invoice quantity shows double-billing anomalies."
              />
            </div>

            <div className="dialog-actions">
              <button 
                className="btn btn-inspect" 
                onClick={() => setDialogRow(null)}
              >
                Cancel
              </button>
              <button 
                className="btn"
                style={{ backgroundColor: '#ef4444', color: '#ffffff' }}
                disabled={!dialogNote.trim()}
                onClick={() => applyRowAction(dialogRow.id, "flag", dialogNote)}
              >
                Submit Flag Request
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
