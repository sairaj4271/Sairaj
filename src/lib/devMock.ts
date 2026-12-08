/**
 * DEVELOPMENT ONLY: an in-browser stand-in for Supabase so the form and admin dashboard
 * can be reviewed before the real project is connected. Only imported when
 * `devMockActive` is true, which is never the case in a production build.
 */
import { normalizeMobile } from '@/utils/mobile';
import type { GuestWish, SubmitResult } from './guestWishes';
import { WishError } from './guestWishes';

const KEY = 'dev-guest-wishes';

function load(): GuestWish[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as GuestWish[];
  } catch {
    return [];
  }
}
function save(rows: GuestWish[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(rows));
  } catch {
    /* storage unavailable: ignore in dev */
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function mockSubmit(name: string, mobile: string, message: string): Promise<SubmitResult> {
  await wait(700);
  const n = name.trim().replace(/\s+/g, ' ');
  const m = normalizeMobile(mobile);
  if (n.length < 2 || n.length > 80) throw new WishError('invalid_name');
  if (!m) throw new WishError('invalid_mobile');
  if (message.length > 1000) throw new WishError('invalid_message');
  const rows = load();
  if (rows.some((r) => r.mobile === m)) return 'duplicate';
  rows.push({ id: crypto.randomUUID(), full_name: n, mobile: m, message: message.trim() || null, created_at: new Date().toISOString() });
  save(rows);
  return 'created';
}

export async function mockList(): Promise<GuestWish[]> {
  await wait(300);
  return load().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function mockDelete(id: string): Promise<void> {
  await wait(200);
  save(load().filter((r) => r.id !== id));
}
