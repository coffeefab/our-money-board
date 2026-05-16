# Future features (post-MVP)

Captured during the original brainstorm so they don't get lost. None of these are needed for the MVP to be useful day one.

## Near-term (next few weekends)

- **CSV import** for monthly bank statement reconciliation. Drop in a CSV, see which expenses you forgot to log, one-tap add the missing ones. Keeps you out of the spreadsheet without crossing the "bank linking" line.
- **PWA install + service worker** so the app feels like a native app on the home screen and works briefly offline. (Vite has a plugin for this.)
- **Per-bill notes.** Sometimes there's a story ("paid by Erika because Fernando's card was declined that week"). One free-text field per bill instance.
- **Search expenses** by note or amount. Useful for "what was that Costco trip last week?"
- **Bulk-mark autopay bills paid** on the 1st of the month — one button, all autopay rows flip to paid.

## Medium-term

- **Daily "did we eat at home today?" streak counter** on the Snapshot. Rewards the actual behavior the household is trying to change.
- **Weekly money mood** per member — a single emoji each picks at check-in. Lightweight signal that something's off without forcing words.
- **Eating-out trend chart** — rolling 6 months. Only chart in the app, and only because eating-out is the explicit behavior goal.
- **Goal celebration** — when a savings goal hits 100%, a small confetti moment and a "Set the next one" CTA.
- **Custom categories** — let the household add categories (e.g., "kids' activities" once school starts).
- **Reorder categories** on the Snapshot.
- **Edit recurring bill templates** in-app (currently only via Supabase Studio).

## Longer-term (nice-to-haves)

- **Two-way Apple Wallet pass** for safe-to-spend, updated daily. Tap your wallet, see what's left this week.
- **Year-over-year view** in November/December — what did we spend on eating out this year vs last? Only meaningful with a year of data.
- **Receipt photos** attached to expenses (Supabase storage bucket per household).
- **Multi-household support** (if the family ever grows or in-laws want their own). Schema already supports this; only UI for switching is missing.
- **Email/SMS digest** every Sunday morning — "Here's where you are." (Supabase scheduled function.)
- **A "we" view vs a "me" view** so each person can see what they personally entered/paid in addition to the household total.

## Deliberately not building

- **Bank linking via Plaid.** The whole point of this app is that we don't need it.
- **Investment tracking.** Out of scope — different mindset, different rhythm.
- **Tax categories / business expenses.** The rental business has its own books; don't muddy this app.
- **AI-powered "insights" or advice.** Awareness is the feature, not analysis.
- **A subscription tier.** Free for us forever.

## Architecture notes for later

- If realtime sync between the two phones starts to matter (e.g., one person watching while the other logs), turn on Supabase realtime channels for the `bills` and `expenses` tables. Pricing-wise we'd still fit free tier.
- If category limits start to feel rigid, consider "flex pool" semantics — under-spending in groceries adds to safe-to-spend without changing the budget number.
- Quick-add parser could be replaced with an on-device LLM via WebGPU once that's mature. Today regex is sufficient and free.
