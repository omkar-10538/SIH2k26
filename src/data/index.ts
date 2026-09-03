// Real-data layer. There are four sources, all sharing the CaseData shape:
//
//   1. transform.ts   — the SIH Crime Graph Dataset (static, real data)
//   2. caseFiles.ts   — the 14 imported CrimeLens .docx case files (static)
//   3. customCases.ts — cases typed in via "+ New Case"      (localStorage)
//   4. ingestStore.ts — cases built by the document extractor (localStorage)
//
// On top of all four, ingestStore also holds *additions*: extra entities,
// relationships, evidence and events attached to a case that already exists.
// That overlay is applied here in getCaseData(), which is what lets a
// document be ingested into a static built-in case without editing it.
import type { Case, CaseData } from '@/types';
import { getCases as getBuiltInCases, getCaseData as getBuiltInCaseData } from './transform';
import { getNexusCaseData } from './nexusLoader';
import {
  getCustomCases, getCustomCaseData,
  deleteCustomCase as removeCustomCase,
} from './customCases';
import { CASE_FILE_DATA } from './caseFiles';
import {
  getIngestedCaseData, withAdditions,
  deleteIngestedCase as removeIngestedCase,
  clearAdditions as removeAdditions,
} from './ingestStore';

export { dateSortKey } from './transform';
export { addCustomCase, deleteCustomCase } from './customCases';
export type { NewCaseInput } from './customCases';
export {
  saveIngestedCase, deleteIngestedCase, appendToCase,
  getAddition, getAllAdditions, clearAdditions,
} from './ingestStore';
export type { CaseAddition } from './ingestStore';

// Canonical case order, and the only place it is defined. The static
// sources come first in a fixed order, then everything created at runtime
// oldest-first — so a newly added case always lands at the bottom of the
// list and never renumbers the cases already there.
function orderedCases(): Case[] {
  const nexusCaseData = getNexusCaseData();
  const staticCases = [
    nexusCaseData.case,
    ...getBuiltInCases(),
    ...CASE_FILE_DATA.map((d) => d.case),
  ];
  const runtimeCases = [
    ...getIngestedCaseData().map((d) => d.case),
    ...getCustomCases(),
  ].sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));

  return [...staticCases, ...runtimeCases];
}

export function getCases(): Case[] {
  return orderedCases().map((c, i) => ({ ...c, caseNo: i + 1 }));
}

/** 1-based position of a case in the canonical order, or undefined. */
export function getCaseNo(caseId: string): number | undefined {
  const i = orderedCases().findIndex((c) => c.id === caseId);
  return i >= 0 ? i + 1 : undefined;
}

// ─── Deleting a case ──────────────────────────────────────────────────
// Only the two localStorage-backed sources can be removed. The SIH dataset
// and the imported .docx case files are compiled into the bundle, so
// "deleting" one would do nothing on reload — better to not offer it than
// to appear to work and then have the case reappear.

/** True when a case is user-created or ingested, and so can be deleted. */
export function isDeletableCase(caseId: string): boolean {
  return getIngestedCaseData().some((d) => d.case.id === caseId)
    || getCustomCases().some((c) => c.id === caseId);
}

/**
 * Removes a user-created or ingested case, along with any documents that
 * were later ingested INTO it (the additions overlay) — otherwise those
 * orphaned entities would linger in localStorage forever, and would be
 * silently re-attached if a new case ever reused the same id.
 *
 * Returns false for static built-in cases, which are not removable.
 */
export function deleteCase(caseId: string): boolean {
  const isIngested = getIngestedCaseData().some((d) => d.case.id === caseId);
  const isCustom = getCustomCases().some((c) => c.id === caseId);
  if (!isIngested && !isCustom) return false;

  if (isIngested) removeIngestedCase(caseId);
  if (isCustom) removeCustomCase(caseId);
  removeAdditions(caseId);
  return true;
}

export function getCaseData(caseId: string): CaseData | null {
  const base =
    caseId === '24-0817' || caseId.toLowerCase().includes('meridian')
      ? getNexusCaseData()
      : getBuiltInCaseData(caseId) ??
        CASE_FILE_DATA.find((d) => d.case.id === caseId) ??
        getIngestedCaseData().find((d) => d.case.id === caseId) ??
        getCustomCaseData(caseId);
  if (!base) return null;

  // Stamp the same display number getCases() would give this case, so a
  // header rendered from getCaseData shows the same label as the card the
  // user clicked.
  const merged = withAdditions(base);
  return { ...merged, case: { ...merged.case, caseNo: getCaseNo(merged.case.id) } };
}

