import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function resolvePublicSiteOrigin(): string {
  const candidates = [
    process.env.VITE_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.APP_URL,
  ];

  for (const raw of candidates) {
    const trimmed = (raw || '').trim().replace(/\/+$/, '');
    if (!trimmed) continue;
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProto);
      const host = parsed.hostname.toLowerCase();
      if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') {
        continue;
      }
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    } catch {
      continue;
    }
  }
  return '';
}

function injectAbsoluteOpenGraphPlugin(): Plugin {
  return {
    name: 'inject-absolute-og-urls',
    transformIndexHtml(html) {
      const origin = resolvePublicSiteOrigin();
      if (!origin) return html;

      const ogImageUrl = `${origin}/og-image.jpg`;
      const ogSquareUrl = `${origin}/og-square.jpg`;

      return html
        .replace(/<link rel="canonical" href="\/">/i, `<link rel="canonical" href="${origin}/">`)
        .replace(/<meta property="og:url" content="\/">/i, `<meta property="og:url" content="${origin}/">`)
        .replace(/content="\/og-image\.jpg"/gi, `content="${ogImageUrl}"`)
        .replace(/href="\/og-image\.jpg"/gi, `href="${ogImageUrl}"`)
        .replace(/"url":\s*"https:\/\/innovationdemocratie\.org"/i, `"url": "${origin}"`)
        .replace(/"image":\s*"\/og-image\.jpg"/i, `"image": "${ogImageUrl}"`)
        .replace(/"logo":\s*"\/og-square\.jpg"/i, `"logo": "${ogSquareUrl}"`);
    },
  };
}

export default defineConfig(() => {
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), injectAbsoluteOpenGraphPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ['react', 'react-dom'],
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react/jsx-runtime'],
    },
  };
});
