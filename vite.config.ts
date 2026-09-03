import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { llmProxyPlugin } from './server/vite-plugin-llm-proxy';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Third argument '' (no prefix filter) loads EVERY variable from .env,
  // not just the VITE_-prefixed ones Vite would otherwise expose to
  // client code. GROQ_API_KEY / ANTHROPIC_API_KEY deliberately have no
  // VITE_ prefix — that's what keeps them out of the browser bundle —
  // so they have to be pulled in this way and handed only to the
  // server-side proxy below, never to `define`/`import.meta.env`.
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GROQ_API_KEY) process.env.GROQ_API_KEY = env.GROQ_API_KEY;
  if (env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;

  return {
    plugins: [react(), llmProxyPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
