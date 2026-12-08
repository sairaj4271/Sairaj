import { devMockActive, isSupabaseConfigured } from './supabaseConfig';

/** One stored guest note, as the admin dashboard sees it. */
export interface GuestWish {
  id: string;
  full_name: string;
  /** Canonical form, e.g. "+919876543210" */
  mobile: string;
  message: string | null;
  /** ISO timestamp of submission */
  created_at: string;
}

export type SubmitResult = 'created' | 'duplicate';
export type WishErrorCode = 'invalid_name' | 'invalid_mobile' | 'invalid_message' | 'unavailable' | 'network';

export class WishError extends Error {
  constructor(public code: WishErrorCode) {
    super(code);
  }
}

/** Whether the form can be shown (backend configured, or the dev mock in development). */
export const guestWishesAvailable = isSupabaseConfigured || devMockActive;

/** Save a guest's note. One entry per mobile number: a repeat returns 'duplicate'. */
export async function submitGuestWish(name: string, mobile: string, message: string): Promise<SubmitResult> {
  if (import.meta.env.DEV && devMockActive) {
    const { mockSubmit } = await import('./devMock');
    return mockSubmit(name, mobile, message);
  }
  if (!isSupabaseConfigured) throw new WishError('unavailable');

  const { getSupabase } = await import('./supabase');
  const { data, error } = await getSupabase().rpc('submit_guest_wish', {
    p_name: name,
    p_mobile: mobile,
    p_message: message,
  });
  if (error) {
    const known = ['invalid_name', 'invalid_mobile', 'invalid_message'] as const;
    const code = known.find((k) => error.message?.includes(k));
    throw new WishError(code ?? 'network');
  }
  return data === 'duplicate' ? 'duplicate' : 'created';
}
