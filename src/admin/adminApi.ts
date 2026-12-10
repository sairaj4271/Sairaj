import { devMockActive, isSupabaseConfigured } from '@/lib/supabaseConfig';
import type { GuestWish } from '@/lib/guestWishes';

/**
 * Admin data access. With Supabase: email + password sign-in, and row-level security
 * only lets accounts listed in public.wedding_admins read or delete entries.
 * In development without keys, a local mock is used (any email, password "dev").
 */
export type AdminState = 'signed-out' | 'set-password' | 'not-admin' | 'admin';

/**
 * An emailed invitation or password-reset link lands here with `#…&type=invite` (or `recovery`)
 * and signs the person in. Read it before the Supabase client consumes the URL, so they are
 * asked to choose a password first.
 */
const linkParams = new URLSearchParams(window.location.hash.slice(1));
let pendingPasswordLink = ['invite', 'recovery'].includes(linkParams.get('type') ?? '');
/** An expired or already-used link comes back as `#error=…`. */
export const linkError = linkParams.get('error')
  ? 'That email link has expired or was already used. Use “Forgot password?” to get a new one.'
  : null;
if (linkError) history.replaceState(null, '', window.location.pathname);

/** Where emailed links (invitation, password reset) should return to. */
const ADMIN_URL = `${window.location.origin}${window.location.pathname}`;

const MOCK_SESSION = 'dev-admin-session';

async function sb() {
  const { getSupabase } = await import('@/lib/supabase');
  return getSupabase();
}

export const adminConfigured = isSupabaseConfigured || devMockActive;

export async function currentState(): Promise<AdminState> {
  if (import.meta.env.DEV && devMockActive) return sessionStorage.getItem(MOCK_SESSION) ? 'admin' : 'signed-out';
  const client = await sb();
  const { data } = await client.auth.getSession();
  if (!data.session) return 'signed-out';
  if (pendingPasswordLink) return 'set-password';
  const { data: isAdmin, error } = await client.rpc('is_wedding_admin');
  if (error) throw error;
  return isAdmin ? 'admin' : 'not-admin';
}

export async function signIn(email: string, password: string): Promise<void> {
  if (import.meta.env.DEV && devMockActive) {
    if (password !== 'dev') throw new Error('Development preview: use the password "dev".');
    sessionStorage.setItem(MOCK_SESSION, email);
    return;
  }
  const { error } = await (await sb()).auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Incorrect email or password.' : error.message);
}

/** Sets the signed-in account's password (after an invitation or reset link). */
export async function setPassword(password: string): Promise<void> {
  const { error } = await (await sb()).auth.updateUser({ password });
  if (error) throw new Error(error.message);
  pendingPasswordLink = false;
  history.replaceState(null, '', window.location.pathname);
}

/** Emails a password-reset link that returns to this page. */
export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await (await sb()).auth.resetPasswordForEmail(email, { redirectTo: ADMIN_URL });
  if (error) throw new Error(error.message);
}

export async function signOut(): Promise<void> {
  if (import.meta.env.DEV && devMockActive) {
    sessionStorage.removeItem(MOCK_SESSION);
    return;
  }
  await (await sb()).auth.signOut();
}

export async function listWishes(): Promise<GuestWish[]> {
  if (import.meta.env.DEV && devMockActive) return (await import('@/lib/devMock')).mockList();
  const { data, error } = await (await sb())
    .from('guest_wishes')
    .select('id, full_name, mobile, message, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function deleteWish(id: string): Promise<void> {
  if (import.meta.env.DEV && devMockActive) return (await import('@/lib/devMock')).mockDelete(id);
  const { error } = await (await sb()).from('guest_wishes').delete().eq('id', id);
  if (error) throw error;
}

/** CSV for Excel / Google Sheets (UTF-8 BOM; cells guarded against formula injection). */
export function toCsv(rows: GuestWish[]): string {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const head = ['Name', 'Mobile', 'Message', 'Submitted (IST)'];
  const lines = rows.map((r) =>
    [r.full_name, r.mobile, r.message ?? '', formatDate(r.created_at)].map(cell).join(','),
  );
  return '\uFEFF' + [head.map(cell).join(','), ...lines].join('\r\n');
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
}
