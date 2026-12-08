import { devMockActive, isSupabaseConfigured } from '@/lib/supabaseConfig';
import type { GuestWish } from '@/lib/guestWishes';

/**
 * Admin data access. With Supabase: email + password sign-in, and row-level security
 * only lets accounts listed in public.wedding_admins read or delete entries.
 * In development without keys, a local mock is used (any email, password "dev").
 */
export type AdminState = 'signed-out' | 'not-admin' | 'admin';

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
