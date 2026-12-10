import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

/**
 * Link previews need absolute URLs. Once the invitation is published, set
 * VITE_SITE_URL (e.g. in .env.local or the host's environment) and rebuild; this adds
 * og:url, og:image and canonical to index.html. Without it, previews show text only.
 */
function sharePreview(siteUrl: string | undefined): Plugin {
  const base = siteUrl?.trim().replace(/\/+$/, '');
  return {
    name: 'share-preview',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.path.endsWith('/index.html') && ctx.path !== '/') return html;
        if (!base) {
          if (!ctx.server) this.warn?.('VITE_SITE_URL is not set: link previews will have no image. Set it after deployment and rebuild.');
          return html;
        }
        const tags = [
          `<link rel="canonical" href="${base}/" />`,
          `<meta property="og:url" content="${base}/" />`,
          `<meta property="og:image" content="${base}/og-image.jpg" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="Lord Ganesha above the names Hemanth and Prasanna, 11 and 12 February 2027" />`,
          `<meta name="twitter:image" content="${base}/og-image.jpg" />`,
        ].join('\n    ');
        return html.replace('</head>', `    ${tags}\n  </head>`);
      },
    },
  };
}

/**
 * Guest wishes are saved in Supabase. A Vercel PRODUCTION build without the Supabase keys
 * would publish a form that cannot save, so it stops with a clear message instead.
 * Preview deployments and local builds only warn (keys may be added to Preview later).
 */
function requireSupabaseKeys(env: Record<string, string>, command: string) {
  if (command !== 'build') return;
  const missing = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'].filter((k) => !env[k]?.trim());
  if (!missing.length) return;
  const msg = `Missing ${missing.join(' and ')}: the guest wishes form cannot save. See supabase/README.md.`;
  if (process.env.VERCEL_ENV === 'production') throw new Error(msg);
  console.warn(`\n⚠ ${msg}\n`);
}

export default defineConfig(({ mode, command }) => {
  // loadEnv reads .env files AND the host's environment variables (Vercel's included)
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  requireSupabaseKeys(env, command);
  return {
    plugins: [react(), sharePreview(env.VITE_SITE_URL)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      rollupOptions: {
        // Two pages: the invitation (index.html) and the private admin dashboard (admin.html),
        // so guests never download any admin code.
        input: {
          main: fileURLToPath(new URL('./index.html', import.meta.url)),
          admin: fileURLToPath(new URL('./admin.html', import.meta.url)),
        },
      },
    },
  };
});
