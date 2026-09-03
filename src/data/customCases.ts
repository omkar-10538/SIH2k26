// ─────────────────────────────────────────────────────────────────
// User-added case store.
//
// The built-in dataset (transform.ts / raw/graph_dataset.json) is a
// fixed, real-data export and is never mutated. Cases created from the
// UI ("+ New Case") are stored separately here, in localStorage, and
// merged on top of the built-in dataset by data/index.ts. This keeps
// the generic transform layer untouched while still letting users add
// fully-fledged cases — with their own people, organizations,
// locations, events and evidence — that persist across reloads.
// ─────────────────────────────────────────────────────────────────
import type { Case, CaseData, Entity, Relationship, Evidence, TimelineEvent } from '@/types';

const STORAGE_KEY = 'nexus_custom_cases';

export interface NewCaseInput {
  name: string;
  state: string;
  districtOrCity: string;
  crimeCategory: string;
  incidentStart: string;
  incidentEnd: string;
  status: string;
  people: { name: string; alias: string; role: string; legalStatus: string; identityStatus: string }[];
  organizations: { name: string; type: string }[];
  locations: { name: string; city: string; district: string; state: string; notes: string }[];
  events: { type: string; date: string; description: string; personName: string; locationName: string }[];
  evidence: { type: string; description: string; personName: string; verification: string }[];
}

function loadAll(): CaseData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CaseData[];
  } catch {
    return [];
  }
}

function saveAll(cases: CaseData[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    /* storage full or unavailable — silently ignore */
  }
}

function slugify(name: string): string {
  return name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 24);
}

export function getCustomCases(): Case[] {
  return loadAll().map((cd) => cd.case);
}

export function getCustomCaseData(caseId: string): CaseData | null {
  return loadAll().find((cd) => cd.case.id === caseId) ?? null;
}

export function addCustomCase(input: NewCaseInput): Case {
  const all = loadAll();
  const baseId = `CUSTOM-${slugify(input.name) || 'CASE'}`;
  let id = baseId;
  let n = 1;
  while (all.some((cd) => cd.case.id === id)) {
    id = `${baseId}-${n++}`;
  }

  const caseObj: Case = {
    id,
    name: input.name,
    state: input.state,
    districtOrCity: input.districtOrCity,
    crimeCategory: input.crimeCategory,
    incidentStart: input.incidentStart,
    incidentEnd: input.incidentEnd,
    status: input.status || 'Under Investigation',
    // Creation order is what puts a new case at the bottom of the list
    // and gives it the next case number — see orderedCases() in data/index.
    created_at: new Date().toISOString(),
  };

  const entities: Entity[] = [];
  entities.push({
    id,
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

  const personIdByName = new Map<string, string>();
  input.people.forEach((p, i) => {
    const pid = `${id}-P${i + 1}`;
    personIdByName.set(p.name, pid);
    entities.push({
      id: pid,
      name: p.name,
      type: 'person',
      alias: p.alias || undefined,
      description: p.role,
      metadata: {
        role: p.role || 'Unknown',
        legalStatus: p.legalStatus || 'Unknown',
        identityStatus: p.identityStatus || 'Unknown',
      },
    });
  });

  input.organizations.forEach((o, i) => {
    entities.push({
      id: `${id}-O${i + 1}`,
      name: o.name,
      type: 'organization',
      description: o.type,
      metadata: { orgType: o.type || 'Unknown' },
    });
  });

  const locationIdByName = new Map<string, string>();
  input.locations.forEach((l, i) => {
    const lid = `${id}-L${i + 1}`;
    locationIdByName.set(l.name, lid);
    entities.push({
      id: lid,
      name: l.name,
      type: 'location',
      description: l.notes || undefined,
      metadata: {
        city: l.city || 'Unknown',
        district: l.district || 'Unknown',
        state: l.state || 'Unknown',
        ...(l.notes ? { notes: l.notes } : {}),
      },
    });
  });

  // Relationships: link every person/org/location back to the case hub.
  const relationships: Relationship[] = [];
  let relCounter = 1;
  for (const [, pid] of personIdByName) {
    relationships.push({
      id: `${id}-R${relCounter++}`,
      source: pid,
      target: id,
      type: 'LINKED_TO_CASE',
      frequency: 1,
      confidence: 0.6,
      firstObserved: '',
      lastObserved: '',
      sourceType: 'user-added',
      evidenceIds: [],
    });
  }
  entities.filter((e) => e.type === 'organization').forEach((org) => {
    relationships.push({
      id: `${id}-R${relCounter++}`,
      source: org.id,
      target: id,
      type: 'LINKED_TO_CASE',
      frequency: 1,
      confidence: 0.6,
      firstObserved: '',
      lastObserved: '',
      sourceType: 'user-added',
      evidenceIds: [],
    });
  });
  for (const [, lid] of locationIdByName) {
    relationships.push({
      id: `${id}-R${relCounter++}`,
      source: id,
      target: lid,
      type: 'HAS_LOCATION',
      frequency: 1,
      confidence: 0.6,
      firstObserved: '',
      lastObserved: '',
      sourceType: 'user-added',
      evidenceIds: [],
    });
  }

  const events: TimelineEvent[] = input.events.map((e, i) => ({
    id: `${id}-E${i + 1}`,
    date: e.date,
    time: '',
    category: e.type || 'Event',
    title: e.type || 'Event',
    description: e.description,
    entityIds: [personIdByName.get(e.personName), locationIdByName.get(e.locationName)].filter(Boolean) as string[],
    evidenceIds: [],
  })).sort((a, b) => a.date.localeCompare(b.date));

  const evidence: Evidence[] = input.evidence.map((ev, i) => ({
    id: `${id}-V${i + 1}`,
    type: ev.type || 'Evidence',
    title: ev.type || 'Evidence',
    summary: ev.description,
    date: '',
    entityIds: personIdByName.get(ev.personName) ? [personIdByName.get(ev.personName)!] : [],
    relationshipIds: [],
    eventIds: [],
    metadata: ev.verification ? { verification: ev.verification } : undefined,
  }));

  const caseData: CaseData = { case: caseObj, entities, relationships, evidence, events, communities: [], alerts: [] };
  all.push(caseData);
  saveAll(all);
  return caseObj;
}

export function deleteCustomCase(caseId: string) {
  saveAll(loadAll().filter((cd) => cd.case.id !== caseId));
}
