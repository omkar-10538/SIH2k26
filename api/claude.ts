// Vercel Edge Function wrapper — see server/llm-proxy.ts for the actual
// request handling, model allowlist and key safety logic.
import { handleLlmProxy } from '../server/llm-proxy';

export const config = { runtime: 'edge' };

export default function handler(req: Request) {
  return handleLlmProxy('claude', req);
}
