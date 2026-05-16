# Our Money Board

A private, mobile-first money app for the two of us. Not a budgeting app. A shared view of where the money is, what's paid, what's left, and how eating-out is tracking.

Built for one specific household. Optimized for quiet awareness, not analytics.

## What it does

- **Snapshot** — one screen for safe-to-spend, alerts, bills paid this month, eating-out progress, savings balance, income.
- **Bills** — recurring bills auto-generate each month. One tap to mark paid. Who paid, from which account.
- **Spending** — categories with monthly limits. Text-to-add ("Tacos $38") or quick-add chips. Eating-out is the featured behavior goal.
- **Savings** — manual balance snapshots plus per-goal progress (emergency fund, house projects, etc.). No bank linking.
- **Check-in** — five soft weekly prompts so money talks happen on a rhythm, not when something's gone wrong.

## Tech

- React 18 + Vite + Tailwind CSS, HashRouter
- Supabase (free tier) for auth + Postgres with Row Level Security
- TanStack Query for data
- Deployed to GitHub Pages

No subscriptions. No bank linking. No third-party budgeting service.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in Supabase URL + anon key
npm run dev
```

Full setup (Supabase project, schema, seed): see [`docs/SETUP.md`](docs/SETUP.md).
Deploying to GitHub Pages: see [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Layout

```
src/
├── App.jsx              router + auth gate
├── lib/                 pure functions: supabase client, parser, alerts, dates, format
├── hooks/               TanStack Query hooks per data domain
├── components/          UI primitives + shared cards (AlertCard, BillRow, etc.)
└── pages/               one file per route (Snapshot, Bills, Spending, Savings, CheckIn, Settings, Login)

supabase/
├── schema.sql           tables + RLS policies
└── seed.sql             realistic household data

docs/
├── SETUP.md             one-time Supabase setup
├── DEPLOY.md            GitHub Pages deploy
├── FUTURE.md            ideas after MVP
├── specs/               design spec
└── plans/               implementation plan
```

## Design system

Warm Paper:
- `#F5EFE6` cream paper background
- `#1F1B16` charcoal ink
- `#B5573A` terracotta accent (money, CTAs, progress)
- `#7A8C6B` sage (under budget, paid)
- Fraunces serif for numbers and headlines, Inter Tight sans for everything else

No red, no shadows, no charts. Cards over tables. Calm > clever.

## Tests

```bash
npm test
```

Covers the quick-add parser and the alert engine — the two places where logic is non-trivial. UI is verified by running the app.

## Principles

- Shared visibility over perfect accounting
- Warm and simple, not corporate
- Low maintenance
- Mobile-first
- Awareness and behavior, not guilt
- No bank linking, no subscriptions
