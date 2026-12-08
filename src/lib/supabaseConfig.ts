/** Tiny config check with no Supabase import, so the guest page can lazy-load the client. */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Development only: without Supabase keys, the form and admin dashboard use an in-browser
 * mock (localStorage) so the design can be reviewed. Never active in a production build.
 */
export const devMockActive = import.meta.env.DEV && !isSupabaseConfigured;
