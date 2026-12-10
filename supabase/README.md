# Guest wishes backend (Supabase + Vercel)

"A Note for the Couple" saves each guest's **name, mobile number, optional message and
submission time** in your Supabase database. Vercel keeps hosting the website.

## How it is secured
- The website only ever holds the **public** key (anon / publishable). It is safe in the browser:
  row-level security (RLS) decides what that key may do.
- **Guests** can do exactly one thing: call `submit_guest_wish()`. The database validates the
  input and allows **one note per mobile number** (`98765 43210`, `+91 98765 43210` and
  `098765 43210` count as the same guest). Guests cannot read, change or delete any notes.
- **Admins** are Supabase Auth users listed in `public.wedding_admins`. Signed in, RLS lets them
  (and only them) read, export and delete notes. Privileged access is decided in the database
  for each signed-in admin, so the **service_role / secret key is never needed**. Don't add it
  to Vercel or to this project.
- A production build never stores notes in the browser. A Vercel **Production** build stops
  with an error if the Supabase keys are missing, so a form that can't save never goes live.

## 1. Create the table, function and policies
Supabase → your project → **SQL Editor → New query** → paste the whole of
`supabase/migrations/20261210000000_guest_wishes.sql` → **Run**. It is safe to run again.
(With the Supabase CLI you can instead run `supabase db push`.)

## 2. Lock down sign-ups
**Authentication → Sign In / Providers**: keep **Email** enabled and turn **off**
"Allow new users to sign up". (Even if someone signed up, they would not be an admin.)

## 3. Add an admin
1. **Authentication → Users → Add user → Create new user**: the admin's email and a strong
   password; tick **Auto Confirm User**.
2. Copy that user's **User UID**, then in the SQL Editor run:
   ```sql
   insert into public.wedding_admins (user_id) values ('PASTE-UID-HERE');
   ```
Repeat for each family member who should see the notes.

## 4. Connect the website
**Project Settings → API** (or **API Keys**):
| Variable | Where to find it |
|---|---|
| `VITE_SUPABASE_URL` | **Project URL**, e.g. `https://abcdefghijklmn.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | **anon public** key (Legacy API Keys tab), or the **publishable** key `sb_publishable_…` |

- **Locally:** paste both into `.env.local` (already created, git-ignored).
- **Vercel:** Project → **Settings → Environment Variables** → add both variables, ticking
  **Production** and **Preview** (Development too if you use `vercel dev`). Then
  **Deployments → ⋯ → Redeploy** the latest production deployment: Vite bakes the values in at
  build time, so a redeploy is required after adding or changing them.
- Optional: `VITE_SITE_URL` = your live address (e.g. `https://your-project.vercel.app`) for
  WhatsApp link previews and `npm run qr`.

## 5. Verify
```bash
npm run verify:supabase
```
Checks, as an anonymous guest: saving works, duplicates are caught in any number format,
bad input is rejected, and guests cannot read, change or delete notes. To include the admin
check and remove the test note automatically, give the admin login **in your own terminal for
that one run** (never in a file):
```powershell
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="..."; npm run verify:supabase; Remove-Item Env:ADMIN_PASSWORD
```

## 6. Use the dashboard
Open `https://<your-site>/admin.html` and sign in. Search by name or mobile, read messages,
see the submission date and time (IST), export to CSV (Excel / Google Sheets), and delete entries.

## Notes
- Limits enforced by the database: name 2–80 characters, message up to 1000 characters.
- `npm run dev` without keys uses an in-browser preview (clearly labelled) so the design can be
  reviewed. It is never used by a production build.
