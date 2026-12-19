// Vercel Edge Function wrapper — see server/llm-proxy.ts for the actual
// request handling.
import { handleGroqModels } from '../../server/llm-proxy';

export const config = { runtime: 'edge' };

export default function handler() {
  return handleGroqModels();
}
