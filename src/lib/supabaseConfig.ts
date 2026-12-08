/** Tiny config check with no Supabase import, so the guest page can lazy-load the client. */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Guest form preview mode: no Supabase keys in this build (locally or on the live site).
 * The form still renders, shows a clear preview notice, and saves notes in that visitor's
 * browser only (not sent to the couple). Connecting Supabase switches it to real storage.
 */
export const wishesPreviewMode = !isSupabaseConfigured;

/**
 * Development only: the admin dashboard's in-browser mock (any email, password "dev").
 * Never active in a production build, where the dashboard says "Not connected yet" instead.
 */
export const devMockActive = import.meta.env.DEV && !isSupabaseConfigured;
