/** Tiny config check with no Supabase import, so the guest page can lazy-load the client. */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Guest form preview mode: DEVELOPMENT ONLY (`npm run dev` without Supabase keys). The form
 * saves notes in this browser so the design can be reviewed, and says so clearly.
 * A production build never stores notes in the browser: without keys the form reports that
 * it cannot send, and Vercel production builds refuse to build without keys (vite.config.ts).
 */
export const wishesPreviewMode = import.meta.env.DEV && !isSupabaseConfigured;

/**
 * Development only: the admin dashboard's in-browser mock (any email, password "dev").
 * Never active in a production build, where the dashboard says "Not connected yet" instead.
 */
export const devMockActive = import.meta.env.DEV && !isSupabaseConfigured;
