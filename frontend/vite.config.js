import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Same-origin cached TTS proxy middleware for instant, natural Telugu, Hindi,
 * Tamil, Kannada, Malayalam, and English audio playback without Referer blocks.
 */
function ttsProxyPlugin() {
  const ALLOWED_LANGS = new Set(['te', 'hi', 'ta', 'kn', 'ml', 'en']);
  const cache = new Map();
  const MAX_CACHE_ENTRIES = 120;

  const handler = async (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api/tts')) {
      return next();
    }
    try {
      const url = new URL(req.url, 'http://localhost');
      const tlRaw = (url.searchParams.get('tl') || 'te').toLowerCase().slice(0, 2);
      const tl = ALLOWED_LANGS.has(tlRaw) ? tlRaw : 'en';
      const q = (url.searchParams.get('q') || '').trim().slice(0, 200);

      if (!q) {
        res.statusCode = 400;
        res.end('Missing query text');
        return;
      }

      const key = `${tl}:${q}`;
      const cached = cache.get(key);
      if (cached) {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Content-Length', cached.length);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.setHeader('X-TTS-Cache', 'HIT');
        res.end(cached);
        return;
      }

      const upstream = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
        tl
      )}&q=${encodeURIComponent(q)}`;

      const response = await fetch(upstream, {
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
      });

      if (!response.ok) {
        res.statusCode = response.status;
        res.end('TTS upstream error');
        return;
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (cache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
      cache.set(key, buffer);

      res.statusCode = 200;
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', buffer.length);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'MISS');
      res.end(buffer);
    } catch (err) {
      res.statusCode = 502;
      res.end(String(err?.message || 'TTS proxy error'));
    }
  };

  return {
    name: 'fieldfrost-tts-proxy',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ttsProxyPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
