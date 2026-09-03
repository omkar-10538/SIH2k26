// ─────────────────────────────────────────────────────────────────
// Reads which AI engines the server-side proxy has keys for, so the UI
// can show "Claude ready" / "Groq ready" / "rules engine only" without
// ever touching a key itself — key presence is the only thing exposed,
// never the key value. See GET /api/status in server/llm-proxy.ts.
// ─────────────────────────────────────────────────────────────────

export interface EngineStatus {
  claude: boolean;
  groq: boolean;
}

const FALLBACK: EngineStatus = { claude: false, groq: false };

let cached: EngineStatus | null = null;
let inflight: Promise<EngineStatus> | null = null;

/**
 * Fetches /api/status once per page load and caches the result — callers
 * that just want a best-effort read (e.g. a settled indicator badge) can
 * use `getCachedEngineStatus()` instead of awaiting this everywhere.
 */
export async function fetchEngineStatus(): Promise<EngineStatus> {
  if (cached) return cached;
  if (inflight) return inflight;

  inflight = fetch('/api/status')
    .then((res) => (res.ok ? res.json() : FALLBACK))
    .then((data) => {
      cached = {
        claude: Boolean(data?.claude),
        groq: Boolean(data?.groq),
      };
      return cached;
    })
    .catch(() => FALLBACK)
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function getCachedEngineStatus(): EngineStatus | null {
  return cached;
}

/** Call after editing .env + restarting the dev server, or just to force
 *  a fresh read (e.g. a manual "recheck" button in the UI). */
export function invalidateEngineStatus(): void {
  cached = null;
}
