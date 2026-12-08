# Guest wishes backend (Supabase)

"A Note for the Couple" saves each guest's name, mobile number, optional message and
submission time in a private Supabase database. Guests can only **add** a note; only
signed-in admins can read, export or delete notes. One note per mobile number.

Until steps 1–3 are done, the form is **hidden on the live site**. In `npm run dev`
the form and dashboard work against a local in-browser mock, so the design can be reviewed.

## 1. Create the project
1. Sign up at https://supabase.com and create a new project (choose the Mumbai region for India).
2. Open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, and click **Run**.

## 2. Lock down sign-ups
**Authentication → Providers → Email**: keep Email enabled. Under **Authentication → Settings**,
turn **off** "Allow new users to sign up". (Even if someone did sign up, they would not be an admin.)

## 3. Connect the site
1. **Project Settings → API**: copy the **Project URL** and the **anon public** key.
2. Copy `.env.example` to `.env.local` and paste both values. Add the same two variables
   in your host's settings (Netlify/Vercel → Environment variables), then rebuild/redeploy.
   Never use the `service_role` key in the site.

## 4. Add an admin
1. **Authentication → Users → Add user → Create new user**: enter the admin's email and a strong
   password (tick "Auto confirm user").
2. Copy that user's **UID**, then in the SQL Editor run:
   ```sql
   insert into public.wedding_admins (user_id) values ('PASTE-UID-HERE');
   ```
Repeat for each family member who should see the notes.

## 5. Use the dashboard
Open `https://<your-site>/admin.html` and sign in. You can search, sort, filter to notes with a
message, export to CSV (opens in Excel / Google Sheets), and delete entries.

## Notes
- Mobile numbers are stored as `+<country code><number>`, so `98765 43210`, `+91 98765 43210`
  and `098765 43210` count as the same guest.
- Limits enforced by the database: name 2–80 characters, message up to 1000 characters.
