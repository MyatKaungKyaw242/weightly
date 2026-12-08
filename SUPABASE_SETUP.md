# Supabase Setup — Weightly

Follow these steps to connect Weightly to a real Supabase backend.

---

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New project**
3. Choose a name (e.g. `weightly`) and a database password
4. Wait for the project to finish provisioning (~1 min)

---

## 2. Run the SQL schema

1. In your Supabase project, go to **SQL Editor** → **New query**
2. Open `supabase/schema.sql` from this project
3. Paste the entire file contents into the editor
4. Click **Run** — all tables, RLS policies, and triggers will be created

---

## 3. Add your credentials

1. In Supabase, go to **Project Settings** → **API**
2. Copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (long JWT string)
3. Create a `.env.local` file in the project root:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

4. Restart the dev server: `npm run dev`

---

## 4. Configure Auth (optional but recommended)

By default Supabase requires email confirmation. To disable it during development:

1. Go to **Authentication** → **Providers** → **Email**
2. Toggle off **Confirm email**

This lets users sign up and log in immediately without checking email.

---

## 5. Test it

1. Go to `http://localhost:5173/register`
2. Create an account
3. Log in — you'll be redirected to the dashboard
4. Add a weight entry and check **Table Editor → weight_entries** in Supabase to confirm it saved

---

## How the backend works

| Table | Description |
|---|---|
| `profiles` | One row per user (auto-created on sign-up via trigger). Stores username, height, unit preference. |
| `weight_entries` | One row per day per user. `(user_id, date)` is unique — logging the same date updates the existing entry. |
| `goals` | Active cutting/bulking/maintenance goal. Only one `active` goal at a time. |

All tables use **Row Level Security** — users can only read and write their own data.

---

## Without credentials (localStorage mode)

If `.env.local` is missing or the URL contains `placeholder`, the app runs fully in localStorage mode with sample data. Auth is bypassed and all state is saved in the browser. This is the default development experience.
