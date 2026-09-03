// ─── Case → map-state resolution ──────────────────────────────────────
// The heat map aggregates cases onto the outlines in ./indiaGeo.ts, which
// means every case's free-text `state` field has to be matched to exactly
// one canonical outline name.
//
// This matters more than it looks: the dataset already contains values the
// outline list does not (e.g. "Manipur/Assam border"), and cases added
// through the "+ New Case" form let anyone type whatever they like. So the
// rule here is: normalise aggressively, match generously, and — when a
// value still cannot be placed — report it rather than dropping it. The map
// surfaces the unresolved count so a typo in a new case is visible instead
// of quietly vanishing from the totals.

import { INDIA_STATES } from './indiaGeo';

/** Canonical outline names, exactly as they appear in INDIA_STATES. */
const CANONICAL = INDIA_STATES.map((s) => s.name);

// Alternate spellings, historic names, abbreviations and the common
// shorthands people actually type. Keys are already normalised.
const ALIASES: Record<string, string> = {
  // Renamed states
  orissa: 'Odisha',
  uttaranchal: 'Uttarakhand',
  pondicherry: 'Puducherry',
  pondichery: 'Puducherry',
  // Delhi, in all its forms
  'new delhi': 'Delhi',
  'nct of delhi': 'Delhi',
  'national capital territory of delhi': 'Delhi',
  'delhi ncr': 'Delhi',
  ncr: 'Delhi',
  // Jammu & Kashmir + Ladakh. These outlines predate the 2019
  // reorganisation, so a Ladakh case is folded into the J&K shape — better
  // than reporting it as unplaceable when there is no outline to hold it.
  jk: 'Jammu and Kashmir',
  'j and k': 'Jammu and Kashmir',
  kashmir: 'Jammu and Kashmir',
  jammu: 'Jammu and Kashmir',
  ladakh: 'Jammu and Kashmir',
  // Spacing / spelling variants
  tamilnadu: 'Tamil Nadu',
  chhatisgarh: 'Chhattisgarh',
  chattisgarh: 'Chhattisgarh',
  chhattisgarh: 'Chhattisgarh',
  uttarpradesh: 'Uttar Pradesh',
  madhyapradesh: 'Madhya Pradesh',
  andhrapradesh: 'Andhra Pradesh',
  arunachalpradesh: 'Arunachal Pradesh',
  himachalpradesh: 'Himachal Pradesh',
  westbengal: 'West Bengal',
  // Island / small UT shorthands
  'andaman and nicobar': 'Andaman and Nicobar Islands',
  andaman: 'Andaman and Nicobar Islands',
  nicobar: 'Andaman and Nicobar Islands',
  'dadra and nagar haveli and daman and diu': 'Dadra and Nagar Haveli',
  dadra: 'Dadra and Nagar Haveli',
  daman: 'Daman and Diu',
  diu: 'Daman and Diu',
};

/**
 * Lower-case, expand "&", and collapse punctuation and runs of whitespace,
 * so "Jammu & Kashmir", "jammu and kashmir" and "JAMMU  AND  KASHMIR" all
 * reduce to the same key.
 */
function normalise(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** True when `needle` appears in `haystack` on whole-word boundaries. */
function containsWord(haystack: string, needle: string): number {
  const i = haystack.indexOf(needle);
  if (i === -1) return -1;
  const before = i === 0 || haystack[i - 1] === ' ';
  const after = i + needle.length === haystack.length || haystack[i + needle.length] === ' ';
  return before && after ? i : -1;
}

/**
 * Resolve a free-text state value to one canonical outline name.
 *
 * Where a value names more than one state ("Manipur/Assam border") the
 * FIRST one mentioned wins, so each case is counted exactly once and the
 * per-state totals still add up to the number of cases placed. Returns null
 * when nothing matches, which the caller should surface rather than ignore.
 */
export function resolveIndiaState(rawState: string | null | undefined): string | null {
  if (!rawState) return null;
  const text = normalise(rawState);
  if (!text) return null;

  let best: { name: string; at: number } | null = null;

  const consider = (name: string, at: number) => {
    if (at === -1) return;
    if (!best || at < best.at) best = { name, at };
  };

  // Exact canonical names first — the overwhelmingly common case.
  for (const name of CANONICAL) consider(name, containsWord(text, normalise(name)));
  // Then the alias table, so "Orissa" still lands on Odisha.
  for (const [alias, name] of Object.entries(ALIASES)) consider(name, containsWord(text, alias));

  return best ? (best as { name: string; at: number }).name : null;
}

export interface StateTally {
  /** Canonical outline name. */
  state: string;
  cases: number;
  entities: number;
  evidence: number;
  /** Case ids that landed on this state, in input order. */
  caseIds: string[];
}

export type MapMetric = 'cases' | 'entities' | 'evidence';

export const MAP_METRICS: { id: MapMetric; label: string }[] = [
  { id: 'cases', label: 'Cases' },
  { id: 'entities', label: 'Entities' },
  { id: 'evidence', label: 'Evidence' },
];

export interface CaseGeoInput {
  id: string;
  state: string;
  entities: number;
  evidence: number;
}

export interface GeoAggregate {
  /** Canonical state name → tally. Only states with at least one case. */
  byState: Map<string, StateTally>;
  /** Highest value across all states, for the metric requested. */
  max: number;
  /** Cases whose `state` could not be matched to any outline. */
  unresolved: { id: string; state: string }[];
}

/**
 * Roll a list of cases up onto states. Pure and allocation-light, so it is
 * safe to memoise on the case list and re-run whenever cases are added.
 */
export function aggregateByState(cases: CaseGeoInput[], metric: MapMetric): GeoAggregate {
  const byState = new Map<string, StateTally>();
  const unresolved: { id: string; state: string }[] = [];

  for (const c of cases) {
    const name = resolveIndiaState(c.state);
    if (!name) {
      unresolved.push({ id: c.id, state: c.state || '—' });
      continue;
    }
    let tally = byState.get(name);
    if (!tally) {
      tally = { state: name, cases: 0, entities: 0, evidence: 0, caseIds: [] };
      byState.set(name, tally);
    }
    tally.cases += 1;
    tally.entities += c.entities;
    tally.evidence += c.evidence;
    tally.caseIds.push(c.id);
  }

  let max = 0;
  for (const t of byState.values()) max = Math.max(max, t[metric]);

  return { byState, max, unresolved };
}

/**
 * Map a value to one of `steps` heat bands (0 = no data, 1..steps = coldest
 * to hottest). Uses equal-width bands over [1, max] so a single case is
 * always visible as band 1 rather than washing out to nothing — with 5 or 6
 * cases a quantile scale would put almost everything in one band.
 */
export function heatBand(value: number, max: number, steps = 5): number {
  if (value <= 0 || max <= 0) return 0;
  // Every state that has data has the SAME amount of it, so there is no
  // gradient to show. Sitting them all in the darkest band would imply
  // "extreme" where the honest reading is just "present" — use a light-mid
  // tone instead.
  if (max === 1) return Math.max(1, Math.round(steps * 0.4));
  const ratio = (value - 1) / (max - 1);
  return Math.min(steps, Math.max(1, Math.ceil(ratio * steps) || 1));
}
