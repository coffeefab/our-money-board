# Setup — Supabase + local dev

You only do this once, when you create the household for the first time.

## 1. Create the Supabase project (3 minutes)

1. Go to <https://supabase.com> and sign in (free tier is fine).
2. **New project** → name it `our-money-board`. Pick the region closest to you. Save the database password somewhere safe (you won't need it day-to-day).
3. Wait ~1 minute for it to finish provisioning.

## 2. Run the schema (1 minute)

1. In the Supabase dashboard, open **SQL Editor**.
2. New query → paste the entire contents of [`supabase/schema.sql`](../supabase/schema.sql) → **Run**.
3. You should see "Success. No rows returned." Tables are now created with Row Level Security policies.

## 3. Create the two accounts (2 minutes)

1. Open **Authentication → Users → Add user → Create new user**.
2. Add Fernando with his real email and a password he'll use. Repeat for Erika.
   - For MVP keep both passwords somewhere safe (a shared password manager works well).
3. After each user is created, click into them to copy their **UID** (the long uuid). You need both UIDs for the next step.

## 4. Run the seed (1 minute)

1. Open [`supabase/seed.sql`](../supabase/seed.sql) in your editor.
2. Replace `ERIKA_USER_ID` and `FERNANDO_USER_ID` at the top with the two UUIDs you just copied.
3. Paste the full file into the Supabase **SQL Editor** → **Run**.
4. The seed creates one household, two members, eight bill templates, eight categories, five savings goals, and ~16 expenses across the last two weeks.

If you make a mistake you can re-run the seed safely — it'll just add another household. To start clean, delete the rows in `households` (cascades will clear the rest).

## 5. Wire the app to Supabase (1 minute)

In the Supabase dashboard, open **Project Settings → API** and copy:

- `Project URL`
- `anon public` API key (NOT the service_role key)

Then in this repo:

```bash
cp .env.example .env.local
```

Open `.env.local` and paste the two values:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...
```

`.env.local` is gitignored, so these never get committed.

## 6. Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (something like `http://localhost:5173/our-money-board/`). Sign in with either Fernando's or Erika's email + password. You should land on the Snapshot screen with seeded bills and expenses.

If you see "Almost there — your account isn't linked to a household," your `members` row's `user_id` doesn't match the auth user's UID — go back to step 4 and re-check the UUIDs.

## Adding a new household later

The schema doesn't restrict multiple households — each user can only see rows where they're a member, so you could host a sibling household on the same Supabase project. Just insert another row into `households` and `members`.

## Resetting / starting over

In SQL Editor:

```sql
delete from households where name = 'Espinoza';
```

Cascade deletes will clean up everything else. Then re-run the seed.
