-- ─────────────────────────────────────────────────────────────
--  Guest wishes ("A Note for the Couple") – Supabase schema
--  Run once in Supabase → SQL Editor (or `supabase db push`). Safe to re-run.
--
--  Security model
--   • Guests (anon key) can ONLY call submit_guest_wish(). They cannot read,
--     list, change or delete anything.
--   • Admins are Supabase Auth users listed in wedding_admins. Only they can
--     read and delete entries (row-level security).
--   • One entry per mobile number (unique constraint on the normalised number).
-- ─────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

create table if not exists public.guest_wishes (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null check (char_length(full_name) between 2 and 80),
  mobile      text not null unique check (mobile ~ '^\+[1-9][0-9]{7,14}$'),
  message     text check (message is null or char_length(message) <= 1000),
  created_at  timestamptz not null default now()
);

create table if not exists public.wedding_admins (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  added_at  timestamptz not null default now()
);

alter table public.guest_wishes   enable row level security;
alter table public.wedding_admins enable row level security;

-- No direct table access for guests; admins get read + delete (still filtered by RLS).
revoke all on public.guest_wishes   from anon, authenticated;
revoke all on public.wedding_admins from anon, authenticated;
grant select, delete on public.guest_wishes   to authenticated;
grant select         on public.wedding_admins to authenticated;

-- Is the signed-in user a wedding admin?
create or replace function public.is_wedding_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.wedding_admins where user_id = auth.uid());
$$;
revoke all on function public.is_wedding_admin() from public;
grant execute on function public.is_wedding_admin() to authenticated;

drop policy if exists "admins read wishes"   on public.guest_wishes;
drop policy if exists "admins delete wishes" on public.guest_wishes;
drop policy if exists "admins see themselves" on public.wedding_admins;

create policy "admins read wishes"   on public.guest_wishes for select to authenticated using (public.is_wedding_admin());
create policy "admins delete wishes" on public.guest_wishes for delete to authenticated using (public.is_wedding_admin());
create policy "admins see themselves" on public.wedding_admins for select to authenticated using (user_id = auth.uid());

-- Mobile numbers are stored in one canonical form (+<country><number>) so that
-- "98765 43210", "+91 98765-43210" and "098765 43210" count as the same guest.
-- Mirrors src/utils/mobile.ts.
create or replace function public.normalize_mobile(raw text)
returns text
language plpgsql
immutable
as $$
declare
  has_plus boolean := btrim(coalesce(raw, '')) like '+%';
  d text := regexp_replace(coalesce(raw, ''), '\D', '', 'g');
begin
  if has_plus then
    null;                                   -- already international
  elsif d ~ '^00[1-9]' then
    d := substr(d, 3);                      -- 00<country>…
  elsif d ~ '^0?[6-9][0-9]{9}$' then
    d := '91' || right(d, 10);              -- Indian mobile without country code
  elsif d ~ '^91[6-9][0-9]{9}$' then
    null;                                   -- 91XXXXXXXXXX
  else
    return null;
  end if;
  if d !~ '^[1-9][0-9]{7,14}$' then
    return null;
  end if;
  return '+' || d;
end;
$$;

-- The only thing guests can do: add one wish per mobile number.
-- Returns 'created' or 'duplicate'.
create or replace function public.submit_guest_wish(p_name text, p_mobile text, p_message text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name    text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_mobile  text := public.normalize_mobile(p_mobile);
  v_message text := nullif(btrim(coalesce(p_message, '')), '');
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if v_mobile is null then
    raise exception 'invalid_mobile' using errcode = '22023';
  end if;
  if v_message is not null and char_length(v_message) > 1000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;

  insert into public.guest_wishes (full_name, mobile, message)
  values (v_name, v_mobile, v_message)
  on conflict (mobile) do nothing;

  if not found then
    return 'duplicate';
  end if;
  return 'created';
end;
$$;
revoke all on function public.submit_guest_wish(text, text, text) from public;
grant execute on function public.submit_guest_wish(text, text, text) to anon, authenticated;
