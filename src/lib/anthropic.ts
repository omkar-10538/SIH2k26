// ─────────────────────────────────────────────────────────────────
// Anthropic (Claude) client for the CaseGraph extraction pipeline.
//
// The Anthropic key lives on the server only (ANTHROPIC_API_KEY in .env,
// read by the local proxy in server/llm-proxy.ts). This module calls
// /api/claude and never sees the key. If the server has no key
// configured, the proxy answers 501 and askClaude() throws an
// AnthropicError the caller can catch and fall through to Groq.
// ─────────────────────────────────────────────────────────────────

export const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

export class AnthropicError extends Error {
  /** true when the server simply has no ANTHROPIC_API_KEY configured —
   *  as opposed to a real upstream failure (bad key, rate limit, network). */
  notConfigured = false;
}

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string | ClaudeContentBlock[];
}

export interface ClaudeContentBlock {
  type: 'text' | 'image';
  text?: string;
  source?: {
    type: 'base64';
    media_type: string;
    data: string;
  };
}

export interface AskClaudeOptions {
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
}

/** Calls the Anthropic Messages API through the local server-side proxy —
 *  see /api/claude in server/llm-proxy.ts. Same-origin, so no CORS setup
 *  is needed. */
export async function askClaude(
  messages: ClaudeMessage[],
  opts: AskClaudeOptions = {},
): Promise<string> {
  const body: Record<string, unknown> = {
    model: CLAUDE_MODEL,
    messages,
    max_tokens: opts.maxTokens ?? 4096,
    temperature: opts.temperature ?? 0,
  };

  if (opts.systemPrompt) {
    body.system = opts.systemPrompt;
  }

  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let detail = res.statusText;
    let code = '';
    try {
      const errBody = await res.json();
      detail = errBody?.error?.message || detail;
      code = errBody?.error?.code || '';
    } catch {
      /* non-JSON error body */
    }
    if (res.status === 501 || code === 'not_configured') {
      const err = new AnthropicError('No Anthropic API key configured on the server.');
      err.notConfigured = true;
      throw err;
    }
    if (res.status === 401) {
      throw new AnthropicError('Anthropic rejected the server\'s API key (401) — check ANTHROPIC_API_KEY in .env.');
    }
    if (res.status === 429) {
      throw new AnthropicError('Anthropic rate limit hit — wait a moment and try again.');
    }
    throw new AnthropicError(`Anthropic request failed: ${detail}`);
  }

  const data = await res.json();
  const textBlock = data?.content?.find((b: any) => b.type === 'text');
  if (!textBlock?.text) throw new AnthropicError('Claude returned an empty response.');
  return textBlock.text as string;
}
