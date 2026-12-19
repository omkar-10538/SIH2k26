// Vercel Edge Function wrapper around the shared handler in
// server/llm-proxy.ts — see that file's header comment for why the core
// logic is written against the Web Fetch API (Request/Response) so this
// wrapper can be this thin.
import { handleStatus } from '../server/llm-proxy';

export const config = { runtime: 'edge' };

export default function handler() {
  return handleStatus();
}
