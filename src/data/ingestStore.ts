// ─── Ingested-case store ──────────────────────────────────────────────
// Holds everything produced by the document extractor, in localStorage:
//
//   cases     — whole new cases built from an uploaded file
//   additions — extra entities/relationships/evidence/events layered ON TOP
//               of a case that already exists
//
// The additions overlay is what makes "add this document to an existing
// case" work at all. The built-in dataset (data/transform.ts) and the
// imported case files (data/caseFiles.ts) are static TypeScript — they
// cannot be edited at runtime. Rather than restrict the feature to
// user-created cases, additions are stored separately and merged in
// data/index.ts at read time, so a document can be attached to ANY of the
// cases in the app.

import type { CaseData, Entity, Relationship, Evidence, TimelineEvent } from '@/types';

const CASES_KEY = 'nexus_ingested_cases';
const ADDITIONS_KEY = 'nexus_case_additions';

export interface CaseAddition {
  entities: Entity[];
  relationships: Relationship[];
  evidence: Evidence[];
  events: TimelineEvent[];
  /** Provenance, shown in the UI so an addition is never mistaken for source data. */
  sources: { file: string; at: string; engine: string }[];
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Quota exceeded or storage disabled. Callers surface this rather than
    // letting the user believe an ingest was saved when it was not.
    return false;
  }
}

// ─── Whole ingested cases ─────────────────────────────────────────────

export function getIngestedCaseData(): CaseData[] {
  return readJson<CaseData[]>(CASES_KEY, []);
}

export function saveIngestedCase(bundle: CaseData): boolean {
  const all = getIngestedCaseData();
  const i = all.findIndex((c) => c.case.id === bundle.case.id);
  // Creation order drives case numbering and list position (see
  // orderedCases() in data/index), so stamp it once and keep it on re-save.
  const stamped: CaseData = {
    ...bundle,
    case: { ...bundle.case, created_at: bundle.case.created_at ?? new Date().toISOString() },
  };
  if (i >= 0) all[i] = { ...stamped, case: { ...stamped.case, created_at: all[i].case.created_at ?? stamped.case.created_at } };
  else all.push(stamped);
  return writeJson(CASES_KEY, all);
}

export function deleteIngestedCase(caseId: string): boolean {
  return writeJson(CASES_KEY, getIngestedCaseData().filter((c) => c.case.id !== caseId));
}

// ─── Additions to existing cases ──────────────────────────────────────

export function getAllAdditions(): Record<string, CaseAddition> {
  return readJson<Record<string, CaseAddition>>(ADDITIONS_KEY, {});
}

export function getAddition(caseId: string): CaseAddition | null {
  return getAllAdditions()[caseId] ?? null;
}

/**
 * Append a bundle's contents to an existing case.
 *
 * Ids are re-prefixed with the target case id and a running sequence, so an
 * addition can never collide with the target's own ids or with a previous
 * addition. Internal references (relationship endpoints, entityIds on
 * evidence and events) are rewritten through the same map, so the added
 * subgraph stays internally consistent after the rename.
 */
export function appendToCase(
  caseId: string,
  bundle: CaseData,
  provenance: { file: string; engine: string },
): boolean {
  const all = getAllAdditions();
  const current: CaseAddition = all[caseId] ?? {
    entities: [], relationships: [], evidence: [], events: [], sources: [],
  };
  const seq = current.sources.length + 1;
  const pfx = `${caseId}-ADD${seq}`;

  const idMap = new Map<string, string>();
  // The bundle's own case hub maps onto the TARGET case's hub, so added
  // entities hang off the existing case rather than importing a second one.
  idMap.set(bundle.case.id, caseId);
  for (const e of bundle.entities) {
    if (e.type === 'case') continue;
    idMap.set(e.id, `${pfx}-${e.id.split('-').pop()}`);
  }
  const map = (oldId: string) => idMap.get(oldId) ?? oldId;

  const entities = bundle.entities
    .filter((e) => e.type !== 'case')
    .map((e) => ({
      ...e,
      id: map(e.id),
      metadata: { ...(e.metadata ?? {}), addedFrom: provenance.file },
    }));

  const relationships = bundle.relationships.map((r, i) => ({
    ...r,
    id: `${pfx}-R${i + 1}`,
    source: map(r.source),
    target: map(r.target),
  }));

  const evidence = bundle.evidence.map((ev, i) => ({
    ...ev,
    id: `${pfx}-EV${i + 1}`,
    entityIds: ev.entityIds.map(map),
  }));

  const events = bundle.events.map((e, i) => ({
    ...e,
    id: `${pfx}-E${i + 1}`,
    entityIds: e.entityIds.map(map),
  }));

  all[caseId] = {
    entities: [...current.entities, ...entities],
    relationships: [...current.relationships, ...relationships],
    evidence: [...current.evidence, ...evidence],
    events: [...current.events, ...events],
    sources: [...current.sources, { ...provenance, at: new Date().toISOString() }],
  };
  return writeJson(ADDITIONS_KEY, all);
}

export function clearAdditions(caseId: string): boolean {
  const all = getAllAdditions();
  delete all[caseId];
  return writeJson(ADDITIONS_KEY, all);
}

/** Merge any stored addition into a case bundle at read time. */
export function withAdditions(bundle: CaseData): CaseData {
  const add = getAddition(bundle.case.id);
  if (!add) return bundle;
  return {
    ...bundle,
    entities: [...bundle.entities, ...add.entities],
    relationships: [...bundle.relationships, ...add.relationships],
    evidence: [...bundle.evidence, ...add.evidence],
    events: [...bundle.events, ...add.events],
  };
}
