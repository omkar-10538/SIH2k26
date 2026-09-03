// ─────────────────────────────────────────────────────────────────
// Groq client for document extraction and the AI Assistant page.
//
// The Groq key lives on the server only (GROQ_API_KEY in .env, read by
// the local proxy in server/llm-proxy.ts — see vite-plugin-llm-proxy.ts
// for how it's wired into `npm run dev`). This module never sees the key:
// it calls /api/groq, which is same-origin, so no CORS setup is needed
// either. If the server has no key configured, the proxy answers 501 and
// askGroq() throws a GroqError the caller can catch and fall through to
// another engine.
// ─────────────────────────────────────────────────────────────────

// Groq moved the Llama models (llama-3.3-70b-versatile, llama-3.1-8b-instant)
// to their Enterprise tier — a free/developer key calling those gets back
// "The model ... does not exist or you do not have access to it". The
// gpt-oss models are the ones served on the free tier, and 120b is the
// stronger of the two for structured extraction.
//
// To check what a given key can actually reach: with the dev server
// running, open http://localhost:5173/api/groq/models
export const GROQ_MODEL = 'openai/gpt-oss-120b';

export interface ChatTurn {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class GroqError extends Error {
  /** true when the server simply has no GROQ_API_KEY configured — as
   *  opposed to a real upstream failure (bad key, rate limit, network). */
  notConfigured = false;
}

export interface AskOptions {
  /** Default 0.3. Extraction passes 0 — it wants the same answer every time. */
  temperature?: number;
  /** Default 1200. Structured extraction needs far more than a chat reply. */
  maxTokens?: number;
  /** Default 'low' — see the note on reasoning tokens below. */
  reasoningEffort?: 'low' | 'medium' | 'high';
}

export async function askGroq(messages: ChatTurn[], opts: AskOptions = {}): Promise<string> {
  const res = await fetch('/api/groq', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: opts.temperature ?? 0.3,
      max_tokens: opts.maxTokens ?? 1200,
      // gpt-oss is a REASONING model: it burns completion tokens thinking
      // before it writes anything, and that thinking counts against
      // max_tokens. If the budget runs out during reasoning, the API still
      // returns 200 but with message.content === "" (the thinking lands in
      // message.reasoning instead), which reads as a silent failure.
      // 'low' keeps reasoning to ~100-150 tokens so the budget goes to the
      // actual answer. Measured: a trivial prompt at max_tokens 20 returned
      // empty; the same prompt at 1000 returned fine.
      reasoning_effort: opts.reasoningEffort ?? 'low',
    }),
  });

  if (!res.ok) {
    let detail = res.statusText;
    let code = '';
    try {
      const body = await res.json();
      detail = body?.error?.message || detail;
      code = body?.error?.code || '';
    } catch {
      /* non-JSON error body */
    }
    if (res.status === 501 || code === 'not_configured') {
      const err = new GroqError('No Groq API key configured on the server.');
      err.notConfigured = true;
      throw err;
    }
    if (res.status === 401) {
      throw new GroqError('Groq rejected the server\'s API key (401) — check GROQ_API_KEY in .env.');
    }
    if (res.status === 429) {
      throw new GroqError('Groq rate limit hit — wait a moment and try again.');
    }
    throw new GroqError(`Groq request failed: ${detail}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) {
    // Almost always the reasoning-token case described above rather than a
    // real outage, so say so instead of a bare "empty response".
    const used = data?.usage?.completion_tokens_details?.reasoning_tokens;
    throw new GroqError(
      `Groq returned no answer text${used ? ` (the model spent ${used} tokens reasoning and ran out of budget)` : ''} — try a shorter document or a higher token limit.`,
    );
  }
  return text as string;
}
