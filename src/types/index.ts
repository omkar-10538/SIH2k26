// ─── Case ─────────────────────────────────────────────────────
// One record per real investigation in the SIH Crime Graph Dataset.
export interface Case {
  id: string;
  /**
   * Display sequence number, assigned by data/index.ts from the canonical
   * case order — 1-based and stable, so CASE 001 always means the same
   * investigation. `id` stays the real record key (24-0817, CYB-002,
   * CUSTOM-...) that every entity, relationship and evidence row points
   * at; this is only what the UI shows. Undefined for a case read outside
   * the ordered list.
   */
  caseNo?: number;
  name: string;
  state: string;
  districtOrCity: string;
  crimeCategory: string;
  incidentStart: string;
  incidentEnd: string;
  status: string;
  description?: string;
  created_at?: string;
}

// ─── Source References ────────────────────────────────────────
// Every AI-extracted entity and relationship carries a citation back
// to the document and passage that justified it. Non-negotiable for
// an investigation tool — analysts must trace any claim to evidence.
export interface SourceRef {
  document_id?: string;
  location: string;   // page/section identifier
  quote: string;      // short direct quote or close paraphrase (≤25 words)
}

// ─── Entity Types ─────────────────────────────────────────────
// 'case' represents the investigation itself as the hub node of its
// own network graph (every person/org/location connects back to it).
export type EntityType = 'case' | 'person' | 'organization' | 'location' | 'vehicle' | 'phone' | 'account' | 'event' | 'communication';

// Role classification for person entities (determines ring colour in 3D graph)
export type EntityRole = 'suspect' | 'witness' | 'victim' | 'associate' | 'unknown';

export type ThreatLevel = 'low' | 'medium' | 'high' | 'critical';

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  alias?: string;
  aliases?: string[];
  description?: string;
  metadata?: Record<string, string | number>;
  communityId?: number;

  // ── CaseGraph extensions ────────────────────────────────────
  /** URL or data-URI of a reference photo (person nodes render this as a circular sprite). */
  image_url?: string;
  /** Role classification — persons only. Drives the ring color on 3D nodes. */
  role?: EntityRole;
  /** AI extraction confidence, 0.0–1.0. Built-in data defaults to 1. */
  confidence?: number;
  /** Citations back to the source document passages. */
  source_refs?: SourceRef[];
  /** False until an analyst explicitly confirms the entity. */
  verified_by_human?: boolean;
}

// ─── Relationship Types ───────────────────────────────────────
// Free-text: real relationship_type values from relationships.csv
// (e.g. ACCUSED_IN, INVESTIGATES, ARRESTED_AT, HAS_LOCATION...)
// Presentation (color/label/line style) is derived dynamically —
// see getRelationshipVisual() in lib/meta.ts — instead of a fixed
// enum, so any relationship type the dataset contains renders
// sensibly without code changes.
export type RelationshipType = string;

// Free-text: real evidence "type" values from evidence.csv
// (e.g. "FSL reports", "DNA profiling", "CCTV footage"...).
// See getEvidenceVisual() in lib/meta.ts.
export type EvidenceSourceType = string;

export interface Relationship {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  frequency: number;
  confidence: number;
  firstObserved: string;
  lastObserved: string;
  sourceType: EvidenceSourceType;
  evidenceIds: string[];
  description?: string;

  // ── CaseGraph extensions ────────────────────────────────────
  /** Citations back to the source document passages. */
  source_refs?: SourceRef[];
  /** Timeframe of the relationship, if known. */
  timeframe?: { start: string | null; end: string | null };
  /** False until an analyst explicitly confirms the relationship. */
  verified_by_human?: boolean;
}

// ─── Document ─────────────────────────────────────────────────
// Tracks uploaded files and their processing status through the
// extraction pipeline.
export type DocumentStatus = 'queued' | 'extracting' | 'done' | 'error';

export interface CaseDocument {
  id: string;
  case_id: string;
  filename: string;
  file_type: string;
  uploaded_at: string;
  processed_status: DocumentStatus;
  error_message?: string;
  /** Data-URI or blob URL of the original file for re-reference. */
  storage_url?: string;
}

// ─── Review Queue ─────────────────────────────────────────────
// AI extraction output lands here first. Nothing reaches the live
// graph without passing through review.
export type ReviewItemStatus = 'pending' | 'accepted' | 'rejected' | 'edited';
export type ReviewItemKind = 'entity' | 'relationship';

export interface ReviewItem {
  id: string;
  case_id: string;
  document_id?: string;
  kind: ReviewItemKind;
  status: ReviewItemStatus;
  /** The proposed entity (when kind === 'entity'). */
  entity?: Entity;
  /** The proposed relationship (when kind === 'relationship'). */
  relationship?: Relationship;
  /** Free-text flags from the AI's needs_review array. */
  needs_review_notes?: string[];
  created_at: string;
}

// ─── Evidence ─────────────────────────────────────────────────
export interface Evidence {
  id: string;
  type: EvidenceSourceType;
  title: string;
  summary: string;
  date: string;
  entityIds: string[];
  relationshipIds: string[];
  eventIds: string[];
  severity?: ThreatLevel;
  metadata?: Record<string, string | number>;
}

// ─── Timeline Events ──────────────────────────────────────────
// Free-text: real event_type values from events.csv. See
// getEventVisual() in lib/meta.ts for icon/color derivation.
export type EventCategory = string;

export interface TimelineEvent {
  id: string;
  date: string;
  time: string;
  category: EventCategory;
  title: string;
  description: string;
  entityIds: string[];
  relationshipId?: string;
  evidenceIds: string[];
  severity?: ThreatLevel;
}

// ─── Communities ──────────────────────────────────────────────
export interface Community {
  id: number;
  label: string;
  description: string;
  memberIds: string[];
  internalConnections: number;
  externalBridges: number;
  color: string;
}

// ─── Alerts / Anomalies ──────────────────────────────────────
export type AlertType = 'communication_burst' | 'cross_community' | 'co_location' | 'transaction_burst' | 'activity_spike';

export interface Alert {
  id: string;
  type: AlertType;
  severity: ThreatLevel;
  title: string;
  entityIds: string[];
  observed: string;
  baseline: string;
  reason: string;
  evidenceIds: string[];
  timestamp: string;
}

// ─── Investigation Priority ──────────────────────────────────
export interface PriorityBreakdown {
  centrality: number;      // 0-100
  evidenceFrequency: number; // 0-100
  anomalyScore: number;     // 0-100
  crossCommunity: number;   // 0-100
  recency: number;          // 0-100
}

export interface InvestigationPriority {
  entityId: string;
  totalScore: number;       // 0-100
  breakdown: PriorityBreakdown;
  role: 'CENTRAL_HUB' | 'INTERMEDIARY' | 'BRIDGE' | 'PERIPHERAL' | 'ISOLATED';
  flags: string[];
}

// ─── Inspector State ─────────────────────────────────────────
export type InspectorMode = 'none' | 'entity' | 'relationship' | 'evidence' | 'tracePath';

export interface InspectorState {
  mode: InspectorMode;
  entityId?: string;
  relationshipId?: string;
  evidenceId?: string;
  traceSource?: string;
  traceTarget?: string;
}

// ─── Per-case dataset bundle ──────────────────────────────────
export interface CaseData {
  case: Case;
  entities: Entity[];
  relationships: Relationship[];
  evidence: Evidence[];
  events: TimelineEvent[];
  communities: Community[];
  alerts: Alert[];
}
