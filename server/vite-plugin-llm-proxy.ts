// ─── Vite plugin: local LLM proxy ──────────────────────────────────────
// Registers /api/groq, /api/claude and /api/status as middleware directly
// on Vite's own dev/preview server — no second process, no extra npm
// script, no CORS to configure. `npm run dev` (or `npm run build` +
// `npm run preview`) is all that's needed; the proxy lives inside the
// same server your laptop is already running.
//
// The handler itself (llm-proxy.ts) is written against the Web Fetch API
// (Request/Response), which is what lets the exact same code also run as
// a Vercel Edge Function or Netlify Function later if this ever needs a
// public URL — this file is only the Node-http-to-fetch-API bridge.
import type { Plugin, ViteDevServer, PreviewServer } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleLlmProxy, handleStatus, handleGroqModels, type Provider } from './llm-proxy';

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function toFetchRequest(req: IncomingMessage): Promise<Request> {
  const method = req.method || 'GET';
  const hasBody = method !== 'GET' && method !== 'HEAD';
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v);
    else if (Array.isArray(v)) headers.set(k, v.join(', '));
  }
  return new Request(`http://localhost${req.url ?? '/'}`, {
    method,
    headers,
    body: hasBody ? await readBody(req) : undefined,
  });
}

async function sendFetchResponse(res: ServerResponse, fr: Response): Promise<void> {
  res.statusCode = fr.status;
  fr.headers.forEach((value, key) => res.setHeader(key, value));
  const buf = Buffer.from(await fr.arrayBuffer());
  res.end(buf);
}

function registerRoutes(server: ViteDevServer | PreviewServer) {
  server.middlewares.use(async (req, res, next) => {
    const url = req.url || '';
    const path = url.split('?')[0];

    try {
      if (path === '/api/status' && req.method === 'GET') {
        await sendFetchResponse(res, handleStatus());
        return;
      }
      if (path === '/api/groq/models' && req.method === 'GET') {
        await sendFetchResponse(res, await handleGroqModels());
        return;
      }
      if (path === '/api/groq' || path === '/api/claude') {
        const provider = path.slice('/api/'.length) as Provider;
        const fetchReq = await toFetchRequest(req);
        const fetchRes = await handleLlmProxy(provider, fetchReq);
        await sendFetchResponse(res, fetchRes);
        return;
      }
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ error: { message: (err as Error).message } }));
      return;
    }

    next();
  });
}

export function llmProxyPlugin(): Plugin {
  return {
    name: 'nexus-llm-proxy',
    // `npm run dev`
    configureServer(server) {
      registerRoutes(server);
    },
    // `npm run build && npm run preview` — same routes, so a more
    // production-like local run still has working AI extraction.
    configurePreviewServer(server) {
      registerRoutes(server);
    },
  };
}
