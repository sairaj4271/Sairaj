#!/usr/bin/env node
/**
 * End-to-end check of the guest wishes backend against the REAL Supabase project.
 *
 *   npm run verify:supabase
 *
 * Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from .env.local (or the environment).
 * As an anonymous visitor (exactly what a guest's browser can do) it checks that:
 *   - a note can be submitted, and a repeat from the same mobile (any format) is a duplicate;
 *   - invalid input is rejected by the database;
 *   - guests can NOT read, insert directly, change or delete any notes.
 * Optional admin check: set ADMIN_EMAIL and ADMIN_PASSWORD in YOUR shell for this one run
 * (never in a file, never in chat). It then signs in, confirms the admin can read the test
 * note, and deletes the test notes again. Without them, the test notes are listed so you can
 * delete them in the admin dashboard (they are named "Connection Test (delete me)").
 */
import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

function loadEnvFile(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

const fileEnv = { ...loadEnvFile('.env'), ...loadEnvFile('.env.local') };
const URL = (process.env.VITE_SUPABASE_URL || fileEnv.VITE_SUPABASE_URL || '').trim();
const KEY = (process.env.VITE_SUPABASE_ANON_KEY || fileEnv.VITE_SUPABASE_ANON_KEY || '').trim();
if (!URL || !KEY) {
  console.error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are empty. Fill them in .env.local first.');
  process.exit(2);
}
if (/service_role|sb_secret_/.test(KEY) || decodeRole(KEY) === 'service_role') {
  console.error('That key is a SECRET (service_role) key. Use the anon / publishable key instead, and rotate the secret key.');
  process.exit(2);
}

function decodeRole(jwt) {
  try {
    return JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString()).role;
  } catch {
    return undefined;
  }
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const guest = createClient(URL, KEY, opts);

let failed = 0;
const pass = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg, extra) => {
  failed++;
  console.log(`  ✗ ${msg}${extra ? `\n      ${extra}` : ''}`);
};

// A test number in the reserved-looking 90000 range, unique per run.
const tail = String(Date.now()).slice(-5);
const local = `90000${tail}`;
const TEST_NAME = 'Connection Test (delete me)';

console.log(`\nSupabase: ${URL}\n\nGuest (anonymous) access`);

// 1. submit
{
  const { data, error } = await guest.rpc('submit_guest_wish', { p_name: TEST_NAME, p_mobile: local, p_message: 'Automated check' });
  if (error) {
    fail('submit a note', `${error.message}${/function .* does not exist|Could not find the function/i.test(error.message) ? '  → run supabase/migrations/*.sql in the SQL Editor' : ''}`);
    console.log('\nCannot continue without a working submit.');
    process.exit(1);
  }
  data === 'created' ? pass('submit a note → saved (created)') : fail('submit a note', `expected "created", got ${JSON.stringify(data)}`);
}

// 2. duplicate, same and different formatting
for (const variant of [local, `+91 ${local.slice(0, 5)} ${local.slice(5)}`, `0${local}`]) {
  const { data, error } = await guest.rpc('submit_guest_wish', { p_name: TEST_NAME, p_mobile: variant, p_message: '' });
  if (error) fail(`duplicate "${variant}"`, error.message);
  else data === 'duplicate' ? pass(`same mobile as "${variant}" → duplicate, not saved twice`) : fail(`duplicate "${variant}"`, `got ${data}`);
}

// 3. validation
for (const [label, args, code] of [
  ['invalid mobile', { p_name: TEST_NAME, p_mobile: '12345', p_message: '' }, 'invalid_mobile'],
  ['name too short', { p_name: 'A', p_mobile: `90001${tail}`, p_message: '' }, 'invalid_name'],
  ['message over 1000 characters', { p_name: TEST_NAME, p_mobile: `90002${tail}`, p_message: 'x'.repeat(1001) }, 'invalid_message'],
]) {
  const { error } = await guest.rpc('submit_guest_wish', args);
  error?.message.includes(code) ? pass(`${label} → rejected (${code})`) : fail(`${label} should be rejected`, error?.message ?? 'it was accepted');
}

// 4. guests cannot read, write or delete directly
{
  const { data, error } = await guest.from('guest_wishes').select('id, full_name, mobile').limit(5);
  if (error || (data && data.length === 0)) pass(`read notes → denied${error ? ` (${error.code ?? error.message})` : ' (no rows visible)'}`);
  else fail('read notes should be denied', `a guest could read ${data.length} row(s)!`);
}
{
  const { error } = await guest.from('guest_wishes').insert({ full_name: TEST_NAME, mobile: `+9190003${tail}` });
  error ? pass(`direct insert (bypassing the checks) → denied (${error.code ?? error.message})`) : fail('direct insert should be denied');
}
{
  const { data, error } = await guest.from('guest_wishes').update({ message: 'hacked' }).neq('id', '00000000-0000-0000-0000-000000000000').select('id');
  error || !data?.length ? pass('change notes → denied') : fail('change notes should be denied', `${data.length} row(s) changed!`);
}
{
  const { data, error } = await guest.from('guest_wishes').delete().neq('id', '00000000-0000-0000-0000-000000000000').select('id');
  error || !data?.length ? pass('delete notes → denied') : fail('delete notes should be denied', `${data.length} row(s) deleted!`);
}
{
  const { data, error } = await guest.from('wedding_admins').select('user_id');
  error || !data?.length ? pass('read the admin list → denied') : fail('admin list should be private');
}

// 5. optional admin check (credentials only from the caller's own shell)
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
console.log('\nAdmin access');
if (!email || !password) {
  console.log('  – skipped (set ADMIN_EMAIL and ADMIN_PASSWORD in your shell to include it)');
  console.log(`  → delete the test note for +91${local} ("${TEST_NAME}") in the admin dashboard`);
} else {
  const admin = createClient(URL, KEY, opts);
  const { error: signErr } = await admin.auth.signInWithPassword({ email, password });
  if (signErr) fail('admin sign-in', signErr.message);
  else {
    pass('admin sign-in');
    const { data: isAdmin, error } = await admin.rpc('is_wedding_admin');
    if (error || !isAdmin) fail('signed-in user is a wedding admin', error?.message ?? 'not listed in public.wedding_admins (see README step 4)');
    else {
      pass('signed-in user is a wedding admin');
      const { data: rows, error: readErr } = await admin.from('guest_wishes').select('id, full_name, mobile, created_at').eq('full_name', TEST_NAME);
      if (readErr) fail('admin reads notes', readErr.message);
      else {
        rows.some((r) => r.mobile === `+91${local}`) ? pass('admin can read the test note (persisted in the database)') : fail('admin should see the test note');
        const { error: delErr } = await admin.from('guest_wishes').delete().eq('full_name', TEST_NAME);
        delErr ? fail('clean up test notes', delErr.message) : pass(`cleaned up ${rows.length} test note(s)`);
      }
    }
    await admin.auth.signOut();
  }
}

console.log(failed ? `\n${failed} check(s) FAILED\n` : '\nAll checks passed\n');
process.exit(failed ? 1 : 0);
