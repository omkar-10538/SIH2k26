// ─── Server-side LLM proxy (core handler) ─────────────────────────────
// The browser must never hold a Groq or Anthropic key: anything Vite
// inlines via import.meta.env.VITE_* ends up as a plain string in the JS
// bundle, readable by anyone with devtools, and a key pasted into
// localStorage is exactly as exposed. This module keeps both keys on the
// server (read from process.env, NOT prefixed with VITE_) and exposes
// three thin endpoints the frontend calls instead:
//
//   POST /api/groq    -> https://api.groq.com/openai/v1/chat/completions
//   POST /api/claude  -> https://api.anthropic.com/v1/messages
//   GET  /api/status  -> { claude: boolean, groq: boolean }  (no key values)
//
// Written against the Web Fetch API (Request/Response), which Node 18+
// (and Vite 5, which requires Node 18+) provides as globals. This lets the
// exact same handler run three ways with only a thin adapter around it:
//   - the local Vite dev/preview server (see vite-plugin-llm-proxy.ts) —
//     the "laptop only, no clone" path this app uses today
//   - a Vercel Edge Function
//   - a Netlify Function v2
//
// Server-side env vars (set in .env for local use — NOT VITE_-prefixed,
// which is what keeps them out of the browser bundle):
//
//   GROQ_API_KEY        (required for /api/groq)
//   ANTHROPIC_API_KEY   (required for /api/claude)

export type Provider = 'groq' | 'claude';

/** Models this proxy will forward. An open passthrough would let anyone
 *  route arbitrary models through these keys. Kept in sync with
 *  GROQ_MODEL in src/lib/groq.ts and CLAUDE_MODEL in src/lib/anthropic.ts. */
const ALLOWED_MODELS: Record<Provider, readonly string[]> = {
  groq: [
    // Available on Groq's free/developer tier
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    // Llama models — these moved to Groq's Enterprise tier, so a free
    // key gets "model does not exist or you do not have access to it".
    // Kept allowlisted so they work immediately on an enterprise key.
    'llama-3.3-70b-versatile',
    'llama-3.1-8b-instant',
  ],
  claude: [
    'claude-sonnet-4-20250514',
    'claude-haiku-4-5-20251001',
  ],
};

/** Documents are truncated to ~24k chars client-side; this is headroom
 *  over that, not a limit anyone should hit legitimately. */
const MAX_BODY_BYTES = 256 * 1024;

const UPSTREAM: Record<Provider, string> = {
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  claude: 'https://api.anthropic.com/v1/messages',
};

const KEY_ENV: Record<Provider, string> = {
  groq: 'GROQ_API_KEY',
  claude: 'ANTHROPIC_API_KEY',
};

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
    },
  });
}

/** Reads an env var across the runtimes this handler targets. */
function readEnv(name: string): string | undefined {
  // Node (local dev server, Netlify/Vercel Node runtime)
  const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  if (nodeEnv?.[name]) return nodeEnv[name];
  // Deno (Netlify Edge)
  const deno = (globalThis as { Deno?: { env?: { get(k: string): string | undefined } } }).Deno;
  if (deno?.env?.get(name)) return deno.env.get(name);
  return undefined;
}

/** GET /api/status — tells the UI which engines are live, without ever
 *  revealing the key values themselves. */
export function handleStatus(): Response {
  return json(
    {
      claude: Boolean(readEnv(KEY_ENV.claude)),
      groq: Boolean(readEnv(KEY_ENV.groq)),
    },
    200,
  );
}

/** GET /api/groq/models — diagnostic. Asks Groq which models this key can
 *  actually reach and returns just the ids, so "model does not exist or
 *  you do not have access to it" can be diagnosed without guessing which
 *  tier the key is on. Never returns the key itself. */
export async function handleGroqModels(): Promise<Response> {
  const apiKey = readEnv(KEY_ENV.groq);
  if (!apiKey) {
    return json({ error: { message: 'GROQ_API_KEY is not set on the server.', code: 'not_configured' } }, 501);
  }
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { authorization: `Bearer ${apiKey}` },
    });
    const body = await res.json() as { data?: Array<{ id?: string }> };
    if (!res.ok) return json(body, res.status);
    const ids = (body.data || []).map((m) => m.id).filter(Boolean).sort();
    return json({ available: ids, allowlisted: ALLOWED_MODELS.groq }, 200);
  } catch (err) {
    return json({ error: { message: `Could not reach Groq: ${(err as Error).message}` } }, 502);
  }
}

export async function handleLlmProxy(provider: Provider, req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return json({ error: { message: 'Method not allowed. Use POST.' } }, 405);
  }

  const apiKey = readEnv(KEY_ENV[provider]);
  if (!apiKey) {
    // 501 rather than 500: the frontend reads this as "no proxy configured"
    // and falls back to the next engine (or the rules engine) with an
    // honest warning, instead of a raw failure.
    return json(
      { error: { message: `${KEY_ENV[provider]} is not set on the server. Add it to .env and restart the dev server.`, code: 'not_configured' } },
      501,
    );
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ error: { message: 'Request body too large.' } }, 413);
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return json({ error: { message: 'Request body must be JSON.' } }, 400);
  }

  const model = typeof payload.model === 'string' ? payload.model : '';
  if (!ALLOWED_MODELS[provider].includes(model)) {
    return json(
      { error: { message: `Model "${model}" is not permitted by this proxy. Allowed: ${ALLOWED_MODELS[provider].join(', ')}.` } },
      400,
    );
  }

  // Build the upstream request ourselves rather than forwarding the
  // client's headers, so a caller cannot smuggle in their own auth or
  // override the API version.
  const headers: Record<string, string> =
    provider === 'groq'
      ? { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` }
      : {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        };

  let upstream: Response;
  try {
    upstream = await fetch(UPSTREAM[provider], {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return json(
      { error: { message: `Could not reach ${provider}: ${(err as Error).message}` } },
      502,
    );
  }

  // Pass the upstream status and body straight through — the client
  // already knows how to read 401/429 and the provider's own error shape.
  const body = await upstream.text();
  return new Response(body, {
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') ?? 'application/json',
      'cache-control': 'no-store',
    },
  });
}
