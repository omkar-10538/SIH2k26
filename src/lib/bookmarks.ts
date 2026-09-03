// ─── Case Bookmarks ─────────────────────────────────────────────────────
// Lightweight, client-only "bookmark this case" feature. Bookmarks are
// purely a UI convenience for the investigator using this browser — they
// are stored in localStorage and never touch the backend, an API, or any
// route. Nothing here changes case data, ordering guarantees from the
// data layer, or any existing behaviour; it only layers an optional
// highlight/sort on top in the UI.

const STORAGE_KEY = 'nexus.bookmarkedCaseIds';

function readAll(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeAll(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage unavailable (private mode, quota, etc.) — bookmarking
    // silently becomes a no-op rather than breaking the page.
  }
}

export function getBookmarkedCaseIds(): Set<string> {
  return new Set(readAll());
}

export function isCaseBookmarked(caseId: string): boolean {
  return readAll().includes(caseId);
}

/** Flips the bookmark state for a case and returns the new state. */
export function toggleCaseBookmark(caseId: string): boolean {
  const current = readAll();
  const idx = current.indexOf(caseId);
  if (idx === -1) {
    writeAll([...current, caseId]);
    return true;
  }
  const next = current.slice();
  next.splice(idx, 1);
  writeAll(next);
  return false;
}
