/**
 * Canonical mobile number (+<country><number>), mirroring public.normalize_mobile() in
 * supabase/migrations/20261210000000_guest_wishes.sql. Accepts Indian mobiles with or without +91 / 0, and international
 * numbers written with + or 00. Returns null when the number isn't valid.
 */
export function normalizeMobile(raw: string): string | null {
  const trimmed = raw.trim();
  if (/[^\d\s()+.-]/.test(trimmed)) return null; // letters or other symbols
  let d = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+')) {
    // already international
  } else if (/^00[1-9]/.test(d)) {
    d = d.slice(2);
  } else if (/^0?[6-9]\d{9}$/.test(d)) {
    d = '91' + d.slice(-10);
  } else if (/^91[6-9]\d{9}$/.test(d)) {
    // 91XXXXXXXXXX
  } else {
    return null;
  }
  return /^[1-9]\d{7,14}$/.test(d) ? `+${d}` : null;
}

/** "+919876543210" → "+91 98765 43210" (other countries: "+44 7700900123"). */
export function formatMobile(canonical: string): string {
  const m = /^\+91(\d{5})(\d{5})$/.exec(canonical);
  if (m) return `+91 ${m[1]} ${m[2]}`;
  return canonical;
}
