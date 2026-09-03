// ─────────────────────────────────────────────────────────────────
// Generic dataset transform layer
//
// Turns the flat SIH Crime Graph Dataset (raw/graph_dataset.json —
// a straight JSON mirror of cases.csv / people.csv / organizations.csv /
// locations.csv / events.csv / evidence.csv / relationships.csv) into
// the per-case shape the UI consumes (Entity / Relationship / Evidence /
// TimelineEvent).
//
// This module contains NO per-case or per-entity special-casing — every
// one of the 5 real cases is produced by running the same generic logic
// over rows filtered by case_id. Nothing here is invented: every field
// comes directly from the dataset, and every relationship rendered in
// the network graph is a real row from relationships.csv.
// ─────────────────────────────────────────────────────────────────
import type { Case, CaseData, Entity, Relationship, Evidence, TimelineEvent } from '@/types';
import raw from './raw/graph_dataset.json';

interface RawCase {
  case_id: string; case_name: string; state: string; district_or_city: string;
  crime_category: string; incident_start: string; incident_end: string; status: string;
}
interface RawPerson {
  person_id: string; case_id: string; public_name: string; alias: string;
  role: string; legal_status: string; identity_status: string;
}
interface RawOrg { org_id: string; case_id: string; name: string; type: string; }
interface RawLocation {
  location_id: string; case_id: string; name: string; city: string;
  district: string; state: string; notes: string;
}
interface RawEvent {
  event_id: string; case_id: string; event_type: string; date: string;
  description: string; primary_person_id: string; location_id: string;
}
interface RawEvidence {
  evidence_id: string; case_id: string; type: string; description: string;
  related_person_id: string; verification: string;
}
interface RawRelationship {
  relationship_id: string; source_id: string; relationship_type: string;
  target_id: string; verification: string; source_note: string; confidence: string;
}

const RAW = raw as unknown as {
  cases: RawCase[];
  people: RawPerson[];
  organizations: RawOrg[];
  locations: RawLocation[];
  events: RawEvent[];
  evidence: RawEvidence[];
  relationships: RawRelationship[];
  sources: unknown[];
};

// Textual confidence -> a representative 0-1 score used for the UI's
// percentage display. The dataset only ever records 'high' or 'medium'.
function confidenceToScore(label: string): number {
  const l = (label || '').toLowerCase();
  if (l === 'high') return 0.9;
  if (l === 'medium') return 0.6;
  if (l === 'low') return 0.35;
  return 0.6;
}

// A location/org's role edges describe WHY it's connected to the case
// (crime scene vs. abduction area vs. investigating agency vs. court...).
// Turn a relationship_type into a short human label for entity metadata.
function roleLabel(type: string): string {
  return type
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function getCases(): Case[] {
  return RAW.cases.map((c) => ({
    id: c.case_id,
    name: c.case_name,
    state: c.state,
    districtOrCity: c.district_or_city,
    crimeCategory: c.crime_category,
    incidentStart: c.incident_start,
    incidentEnd: c.incident_end,
    status: c.status,
  }));
}

export function getCaseData(caseId: string): CaseData | null {
  const rawCase = RAW.cases.find((c) => c.case_id === caseId);
  if (!rawCase) return null;

  const caseObj: Case = {
    id: rawCase.case_id,
    name: rawCase.case_name,
    state: rawCase.state,
    districtOrCity: rawCase.district_or_city,
    crimeCategory: rawCase.crime_category,
    incidentStart: rawCase.incident_start,
    incidentEnd: rawCase.incident_end,
    status: rawCase.status,
  };

  const people = RAW.people.filter((p) => p.case_id === caseId);
  const orgs = RAW.organizations.filter((o) => o.case_id === caseId);
  const locations = RAW.locations.filter((l) => l.case_id === caseId);
  const rawEvents = RAW.events.filter((e) => e.case_id === caseId);
  const rawEvidence = RAW.evidence.filter((e) => e.case_id === caseId);

  // Every relationship row whose endpoints are BOTH members of this
  // case's node set (case id itself, its people, orgs, locations) is a
  // real, source-backed edge for the network graph.
  const graphNodeIds = new Set<string>([
    caseId,
    ...people.map((p) => p.person_id),
    ...orgs.map((o) => o.org_id),
    ...locations.map((l) => l.location_id),
  ]);
  const eventIdSet = new Set(rawEvents.map((e) => e.event_id));
  const evidenceIdSet = new Set(rawEvidence.map((e) => e.evidence_id));

  const graphRelationshipRows = RAW.relationships.filter(
    (r) => graphNodeIds.has(r.source_id) && graphNodeIds.has(r.target_id)
  );

  // Evidence <-> Event links: relationship rows shaped EVIDENCE_ID -> EVENT_ID
  // (SUPPORTS / PART_OF / EXAMINED_IN). These feed cross-navigation between
  // the Evidence and Timeline sections rather than the entity network graph.
  const evidenceToEvents = new Map<string, string[]>();
  const eventToEvidence = new Map<string, string[]>();
  for (const r of RAW.relationships) {
    if (evidenceIdSet.has(r.source_id) && eventIdSet.has(r.target_id)) {
      if (!evidenceToEvents.has(r.source_id)) evidenceToEvents.set(r.source_id, []);
      evidenceToEvents.get(r.source_id)!.push(r.target_id);
      if (!eventToEvidence.has(r.target_id)) eventToEvidence.set(r.target_id, []);
      eventToEvidence.get(r.target_id)!.push(r.source_id);
    }
  }

  // ── Entities ────────────────────────────────────────────────
  const entities: Entity[] = [];

  entities.push({
    id: caseObj.id,
    name: caseObj.name,
    type: 'case',
    description: caseObj.crimeCategory,
    metadata: {
      state: caseObj.state,
      district: caseObj.districtOrCity,
      status: caseObj.status,
      incidentStart: caseObj.incidentStart || 'Unknown',
      incidentEnd: caseObj.incidentEnd || 'Unknown',
    },
  });

  for (const p of people) {
    entities.push({
      id: p.person_id,
      name: p.public_name,
      type: 'person',
      alias: p.alias && p.alias !== p.public_name ? p.alias : undefined,
      description: p.role,
      metadata: {
        role: p.role || 'Unknown',
        legalStatus: p.legal_status || 'Unknown',
        identityStatus: p.identity_status || 'Unknown',
      },
    });
  }

  for (const o of orgs) {
    const roleRow = graphRelationshipRows.find((r) => r.source_id === o.org_id && r.target_id === caseId);
    entities.push({
      id: o.org_id,
      name: o.name,
      type: 'organization',
      description: o.type.replace(/_/g, ' '),
      metadata: {
        orgType: o.type.replace(/_/g, ' '),
        ...(roleRow ? { roleInCase: roleLabel(roleRow.relationship_type) } : {}),
      },
    });
  }

  for (const l of locations) {
    const roleRow = graphRelationshipRows.find((r) => r.source_id === caseId && r.target_id === l.location_id);
    entities.push({
      id: l.location_id,
      name: l.name,
      type: 'location',
      description: l.notes || undefined,
      metadata: {
        city: l.city || 'Unknown',
        district: l.district || 'Unknown',
        state: l.state || 'Unknown',
        ...(roleRow ? { roleInCase: roleLabel(roleRow.relationship_type) } : {}),
        ...(l.notes ? { notes: l.notes } : {}),
      },
    });
  }

  // ── Relationships (network graph edges) ─────────────────────
  const relationships: Relationship[] = graphRelationshipRows.map((r) => ({
    id: r.relationship_id,
    source: r.source_id,
    target: r.target_id,
    type: r.relationship_type,
    frequency: 1,
    confidence: confidenceToScore(r.confidence),
    firstObserved: '',
    lastObserved: '',
    sourceType: r.verification || 'source-backed',
    evidenceIds: [],
    description: r.source_note || undefined,
  }));

  // ── Evidence ─────────────────────────────────────────────────
  const evidenceList: Evidence[] = rawEvidence.map((e) => ({
    id: e.evidence_id,
    type: e.type,
    title: e.type,
    summary: e.description,
    date: '',
    entityIds: e.related_person_id ? [e.related_person_id] : [],
    relationshipIds: [],
    eventIds: evidenceToEvents.get(e.evidence_id) || [],
    metadata: e.verification ? { verification: e.verification } : undefined,
  }));

  // ── Timeline events ─────────────────────────────────────────
  const events: TimelineEvent[] = rawEvents
    .map((e) => ({
      id: e.event_id,
      date: e.date,
      time: '',
      category: e.event_type,
      title: e.event_type,
      description: e.description,
      entityIds: [e.primary_person_id, e.location_id].filter(Boolean) as string[],
      evidenceIds: eventToEvidence.get(e.event_id) || [],
    }))
    .sort((a, b) => dateSortKey(a.date).localeCompare(dateSortKey(b.date)));

  return {
    case: caseObj,
    entities,
    relationships,
    evidence: evidenceList,
    events,
    communities: [],
    alerts: [],
  };
}

// Builds a zero-padded, lexicographically-sortable key out of the
// dataset's mixed-precision date strings (YYYY, YYYY-MM, YYYY-MM-DD,
// and day ranges like "2025-04-07/11" — sorted on the range's start).
export function dateSortKey(dateStr: string): string {
  if (!dateStr) return '0000-00-00';
  const first = dateStr.split('/')[0].trim();
  const parts = first.split('-');
  const y = (parts[0] || '0000').padStart(4, '0');
  const m = (parts[1] || '01').padStart(2, '0');
  const d = (parts[2] || '01').padStart(2, '0');
  return `${y}-${m}-${d}`;
}
