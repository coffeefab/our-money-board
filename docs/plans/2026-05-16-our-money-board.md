# Our Money Board Implementation Plan

**Goal:** Build a mobile-first React + Vite + Supabase web app for shared household money visibility between Erika and Fernando, deployable for free to GitHub Pages.

**Architecture:** Static React SPA (HashRouter) → Supabase Postgres (RLS-enforced) for data + auth. No edge functions. No cron. Recurring bills generated client-side on month roll. Alerts computed on render, dismissals persisted.

**Tech Stack:** React 18, Vite 5, Tailwind 3, TanStack Query 5, Zustand, Supabase JS v2, date-fns, Fraunces + Inter Tight fonts.

---

## Task 1: Scaffold Vite + Tailwind + dependencies

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `public/404.html`, `.env.example`, `README.md`

- [ ] **Step 1.1: Initialize package.json**

```bash
cd /Users/eespinoz/our-money-board && npm init -y
```

- [ ] **Step 1.2: Install dependencies**

```bash
npm install react react-dom react-router-dom @supabase/supabase-js @tanstack/react-query zustand date-fns
npm install -D vite @vitejs/plugin-react tailwindcss postcss autoprefixer
```

- [ ] **Step 1.3: Replace package.json scripts**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "npm run build && touch dist/.nojekyll && cp dist/index.html dist/404.html"
  }
}
```

- [ ] **Step 1.4: Create vite.config.js with GH Pages base**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/our-money-board/'
})
```

- [ ] **Step 1.5: Create tailwind.config.js with Warm Paper tokens**

```js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5EFE6',
        'paper-soft': '#EFE7DA',
        ink: '#1F1B16',
        'ink-soft': '#6B5F52',
        accent: '#B5573A',
        'accent-deep': '#923F25',
        'accent-soft': '#E8D3C7',
        sage: '#7A8C6B',
        clay: '#C8956D',
        hairline: '#D9CFC0'
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif']
      },
      borderRadius: { '2xl': '1.25rem' }
    }
  },
  plugins: []
}
```

- [ ] **Step 1.6: postcss.config.js**

```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } }
```

- [ ] **Step 1.7: index.html with font links**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#F5EFE6" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet" />
    <title>Our Money Board</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 1.8: src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html, body { background: #F5EFE6; color: #1F1B16; }
  body { font-family: 'Inter Tight', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  h1, h2, h3 { font-family: 'Fraunces', Georgia, serif; }
}
```

- [ ] **Step 1.9: src/main.jsx**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
```

- [ ] **Step 1.10: .env.example + .env.local**

```
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

- [ ] **Step 1.11: public/404.html (copy of index.html for GH Pages refresh)**

Same content as index.html.

- [ ] **Step 1.12: Verify dev server boots**

Run `npm run dev` and confirm Vite serves on localhost. Stub `src/App.jsx` to render `<h1>Our Money Board</h1>` for now.

- [ ] **Step 1.13: Commit**

`git add . && git commit -m "feat: scaffold Vite + Tailwind + Warm Paper tokens"`

---

## Task 2: Supabase schema + RLS + seed

**Files:**
- Create: `supabase/schema.sql`, `supabase/seed.sql`, `docs/SETUP.md`

- [ ] **Step 2.1: Write schema.sql with 9 tables, RLS, and helpers**

Use the schema from the spec. Each table has `household_id`, every table has RLS enabled, every table has a single policy:
`auth.uid() IN (SELECT user_id FROM members WHERE household_id = <table>.household_id)`.

Include trigger that auto-generates this month's `bills` rows from `bill_templates` on first read — actually no, do this client-side as designed.

Include UNIQUE constraint on `bills(template_id, month_key)`.

- [ ] **Step 2.2: Write seed.sql with realistic Espinoza data**

Insert one household, two members (placeholders for the auth.users IDs the user creates manually), bill_templates for mortgage / electric / water / internet / phones / car ins / student loans / trash, categories with monthly_limits, savings_goals, one savings_snapshot, ~10 expenses.

- [ ] **Step 2.3: Write SETUP.md**

Step-by-step: create Supabase project → run schema.sql in SQL editor → create two auth users (Erika + Fernando) → manually update `members.user_id` with their auth UUIDs → run seed.sql → copy URL + anon key into `.env.local`.

- [ ] **Step 2.4: Commit**

`git add supabase docs/SETUP.md && git commit -m "feat: add Supabase schema, RLS policies, and seed"`

---

## Task 3: Supabase client + auth context + routing shell

**Files:**
- Create: `src/lib/supabase.js`, `src/hooks/useAuth.js`, `src/hooks/useHousehold.js`, `src/pages/Login.jsx`, `src/App.jsx` (replace)

- [ ] **Step 3.1: src/lib/supabase.js**

```js
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  { auth: { persistSession: true, autoRefreshToken: true } }
)
```

- [ ] **Step 3.2: src/hooks/useAuth.js**

Hook that subscribes to `supabase.auth.onAuthStateChange`, exposes `{ user, loading, signIn, signOut }`.

- [ ] **Step 3.3: src/hooks/useHousehold.js**

Hook that on `user.id` change, fetches the `members` row where `user_id = user.id`, returns `{ householdId, member, loading }`.

- [ ] **Step 3.4: src/pages/Login.jsx**

Email + password form. On submit, calls `signIn`. Show error inline. Center on screen, paper bg, Fraunces title "Our Money Board", terracotta button.

- [ ] **Step 3.5: src/App.jsx with HashRouter + 5-tab gated routes**

```jsx
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth } from './hooks/useAuth.js'
// ... pages

const qc = new QueryClient()

function Gate({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Gate><Shell /></Gate>}>
            <Route path="/" element={<Snapshot />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/spending" element={<Spending />} />
            <Route path="/savings" element={<Savings />} />
            <Route path="/checkin" element={<CheckIn />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  )
}
```

- [ ] **Step 3.6: Verify login UI renders**

Run dev, hit `/#/login`, see Warm Paper login form.

- [ ] **Step 3.7: Commit**

---

## Task 4: UI primitives + Shell layout

**Files:**
- Create: `src/components/ui/Card.jsx`, `ProgressBar.jsx`, `Button.jsx`, `Input.jsx`, `Toggle.jsx`, `BottomSheet.jsx`, `src/components/TopBar.jsx`, `BottomNav.jsx`, `Shell.jsx`, `src/lib/format.js`, `src/lib/dates.js`

- [ ] **Step 4.1: src/lib/format.js**

```js
export const money = n => `$${Math.round(Number(n) || 0).toLocaleString('en-US')}`
export const moneyExact = n => `$${(Number(n) || 0).toFixed(2)}`
export const pct = (a, b) => b > 0 ? Math.round((a / b) * 100) : 0
```

- [ ] **Step 4.2: src/lib/dates.js**

```js
import { startOfMonth, endOfMonth, format, differenceInDays, getISOWeek, getISOWeekYear, parseISO } from 'date-fns'

export const monthKey = (d = new Date()) => format(d, 'yyyy-MM')
export const weekKey = (d = new Date()) => `${getISOWeekYear(d)}-W${String(getISOWeek(d)).padStart(2, '0')}`
export const todayISO = () => new Date().toISOString().slice(0, 10)
export const monthBounds = (d = new Date()) => ({ start: startOfMonth(d), end: endOfMonth(d) })
export const daysUntil = iso => differenceInDays(parseISO(iso), new Date())
```

- [ ] **Step 4.3: UI primitives — see spec for visual rules**

Each is a small, focused component:

```jsx
// Card.jsx
export default function Card({ children, className = '', as: As = 'div', ...rest }) {
  return (
    <As className={`bg-paper border border-hairline rounded-2xl p-5 ${className}`} {...rest}>
      {children}
    </As>
  )
}

// ProgressBar.jsx
export default function ProgressBar({ value, max, tone = 'accent' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  const fillClass = tone === 'sage' ? 'bg-sage' : tone === 'clay' ? 'bg-clay' : tone === 'over' ? 'bg-accent-deep' : 'bg-accent'
  return (
    <div className="h-2 bg-accent-soft/50 rounded-full overflow-hidden">
      <div className={`h-full ${fillClass} rounded-full transition-[width] duration-500`} style={{ width: `${pct}%` }} />
    </div>
  )
}

// Button.jsx — primary terracotta pill, secondary outlined
// Input.jsx — paper bg, hairline border, focus:border-accent
// Toggle.jsx — terracotta when on, hairline when off
// BottomSheet.jsx — fixed bottom drawer with backdrop, slides up
```

- [ ] **Step 4.4: BottomNav with 5 tabs**

Icons via inline SVG (no extra dep). Active tab uses accent, inactive uses ink-soft.

- [ ] **Step 4.5: TopBar with household name + date in Fraunces**

- [ ] **Step 4.6: Shell.jsx wraps `<Outlet />` with TopBar + BottomNav**

- [ ] **Step 4.7: Verify primitives render**

In dev server, briefly drop a `<Card><ProgressBar value={75} max={100}/></Card>` into Snapshot stub. Check spacing, colors, fonts.

- [ ] **Step 4.8: Commit**

---

## Task 5: Quick-add parser (pure function, with tests)

**Files:**
- Create: `src/lib/parseQuickAdd.js`, `src/lib/parseQuickAdd.test.js`

- [ ] **Step 5.1: Write the failing test**

```js
import { describe, it, expect } from 'vitest'
import { parseQuickAdd } from './parseQuickAdd.js'

describe('parseQuickAdd', () => {
  it('parses "Tacos $38" → eating_out', () => {
    expect(parseQuickAdd('Tacos $38')).toEqual({ amount: 38, category: 'eating_out', note: 'Tacos' })
  })
  it('parses "$12 coffee"', () => {
    expect(parseQuickAdd('$12 coffee')).toEqual({ amount: 12, category: 'coffee', note: null })
  })
  it('parses "45 groceries trader joes"', () => {
    expect(parseQuickAdd('45 groceries trader joes')).toEqual({ amount: 45, category: 'groceries', note: 'trader joes' })
  })
  it('defaults to misc when no keyword', () => {
    expect(parseQuickAdd('20 random thing')).toEqual({ amount: 20, category: 'misc', note: 'random thing' })
  })
  it('handles decimals', () => {
    expect(parseQuickAdd('Lunch $14.50')).toEqual({ amount: 14.5, category: 'eating_out', note: 'Lunch' })
  })
})
```

- [ ] **Step 5.2: Install vitest**

```bash
npm install -D vitest
```

Add to package.json scripts: `"test": "vitest run"`.

- [ ] **Step 5.3: Run test, see failure**

`npm test` → fails (parseQuickAdd undefined).

- [ ] **Step 5.4: Implement parseQuickAdd**

```js
const KEYWORDS = {
  eating_out: ['taco', 'tacos', 'dinner', 'lunch', 'breakfast', 'brunch', 'restaurant', 'sushi', 'pizza', 'burger', 'date night', 'ate out', 'eat out'],
  coffee: ['coffee', 'latte', 'starbucks', 'espresso', 'cappuccino', 'cafe'],
  groceries: ['groceries', 'grocery', 'hmart', 'costco', 'trader', 'safeway', 'kroger', 'market', 'whole foods'],
  gas: ['gas', 'shell', 'chevron', 'fuel', 'exxon', 'arco'],
  household: ['target', 'ikea', 'amazon', 'household'],
  baby_family: ['baby', 'diaper', 'formula', 'kids', 'daycare'],
  church: ['church', 'tithe', 'offering', 'giving']
}

export function parseQuickAdd(text) {
  if (!text) return null
  const numMatch = text.match(/\$?(\d+(?:\.\d{1,2})?)/)
  if (!numMatch) return null
  const amount = parseFloat(numMatch[1])
  const lower = text.toLowerCase()
  let category = 'misc'
  let matched = null
  for (const [cat, words] of Object.entries(KEYWORDS)) {
    const hit = words.find(w => lower.includes(w))
    if (hit) { category = cat; matched = hit; break }
  }
  let note = text
    .replace(numMatch[0], '')
    .replace(/\$/g, '')
  if (matched) {
    const re = new RegExp(matched, 'i')
    note = note.replace(re, '')
  }
  note = note.replace(/\s+/g, ' ').trim()
  return { amount, category, note: note || null }
}
```

- [ ] **Step 5.5: Run tests, all pass**

- [ ] **Step 5.6: Commit**

---

## Task 6: Alert engine (pure function, with tests)

**Files:**
- Create: `src/lib/alerts.js`, `src/lib/alerts.test.js`

- [ ] **Step 6.1: Write tests**

```js
import { describe, it, expect } from 'vitest'
import { computeAlerts } from './alerts.js'

const baseCtx = {
  today: new Date('2026-05-16'),
  monthKey: '2026-05',
  weekKey: '2026-W20',
  bills: [],
  expensesByCategory: {},
  categories: [],
  lastSavingsSnapshotAt: new Date('2026-05-12'),
  hasCheckinThisWeek: false,
  dismissed: new Set()
}

it('fires 75% eating-out alert', () => {
  const ctx = { ...baseCtx,
    categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
    expensesByCategory: { eating_out: 225 } }
  const alerts = computeAlerts(ctx)
  expect(alerts.find(a => a.key === 'eating_out_75_2026-05')).toBeTruthy()
})

it('does not fire 75% when 50% only', () => {
  const ctx = { ...baseCtx,
    categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
    expensesByCategory: { eating_out: 160 } }
  expect(computeAlerts(ctx).find(a => a.key.startsWith('eating_out_75'))).toBeUndefined()
})

it('fires bill_due when due in 2 days', () => {
  const ctx = { ...baseCtx,
    bills: [{ id: 'b1', name: 'Car insurance', due_date: '2026-05-18', paid: false }] }
  expect(computeAlerts(ctx).find(a => a.key === 'bill_b1_due')).toBeTruthy()
})

it('fires bill_overdue when past due', () => {
  const ctx = { ...baseCtx,
    bills: [{ id: 'b2', name: 'Mortgage', due_date: '2026-05-01', paid: false }] }
  expect(computeAlerts(ctx).find(a => a.key === 'bill_b2_overdue')).toBeTruthy()
})

it('respects dismissed', () => {
  const ctx = { ...baseCtx,
    categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
    expensesByCategory: { eating_out: 225 },
    dismissed: new Set(['eating_out_75_2026-05']) }
  expect(computeAlerts(ctx).find(a => a.key === 'eating_out_75_2026-05')).toBeUndefined()
})
```

- [ ] **Step 6.2: Implement computeAlerts**

Function takes the ctx, returns array of `{ key, severity, title, body, dismissible }` filtered by `dismissed`. Logic per spec section 7.

- [ ] **Step 6.3: All tests pass**

- [ ] **Step 6.4: Commit**

---

## Task 7: Data hooks (useBills, useExpenses, useCategories, useSavings, useCheckins, useAlerts)

**Files:**
- Create: `src/hooks/useBills.js`, `useExpenses.js`, `useCategories.js`, `useSavings.js`, `useCheckins.js`, `useAlerts.js`, `useAlertDismissals.js`

- [ ] **Step 7.1: useBills**

Uses TanStack Query. `useBills(householdId, monthKey)` does two things:
1. Read `bill_templates WHERE active`, read `bills WHERE month_key`, find templates with no row for this month, insert them in one batch (idempotent).
2. Return the full `bills` rows for the month, sorted by due_date.

Mutations: `markPaid(billId, { paid_by, paid_from })`.

- [ ] **Step 7.2: useExpenses**

`useExpenses(householdId, { month })` returns expenses for the month plus aggregations `byCategory`.

Mutations: `addExpense({ amount, category, note })`.

- [ ] **Step 7.3: useCategories**

CRUD around `categories` table.

- [ ] **Step 7.4: useSavings**

Returns goals + most-recent snapshot.

Mutations: `recordSnapshot(total_balance, note)`, `updateGoal(id, patch)`.

- [ ] **Step 7.5: useCheckins**

Returns whether current week has a checkin row.

Mutation: `saveCheckin(answers)`.

- [ ] **Step 7.6: useAlertDismissals**

Returns Set of dismissed alert keys for current month/week + `dismiss(key)` mutation.

- [ ] **Step 7.7: useAlerts**

Composes the above + calls `computeAlerts` from lib/alerts.js.

- [ ] **Step 7.8: Commit**

---

## Task 8: Snapshot page

**Files:**
- Create: `src/pages/Snapshot.jsx`, `src/components/SafeToSpendCard.jsx`, `AlertCard.jsx`, `CategoryProgress.jsx`

- [ ] **Step 8.1: SafeToSpendCard**

Big terracotta card with Fraunces $amount and "through Sunday" subtitle. Tap to expand → shows formula in plain language.

- [ ] **Step 8.2: AlertCard**

Paper-soft bg, 4px terracotta left border, title in Fraunces 16, body in Inter 14, dismiss × on right.

- [ ] **Step 8.3: CategoryProgress**

Label + spent/limit + ProgressBar. Tone changes based on pct (sage <50, accent <75, clay <90, over ≥100).

- [ ] **Step 8.4: Snapshot page**

Vertical stack on mobile:
- Safe-to-spend card
- Alerts (sorted by severity)
- Bills summary card with "X of Y paid"
- Eating out (full-width emphasis)
- Groceries
- Other categories (collapsed list, tap to expand)
- Savings balance with last-updated

- [ ] **Step 8.5: Manual verification**

Open `/`, see Snapshot with seeded data. Confirm Fraunces renders, terracotta is right shade, mobile breakpoint at 375px feels right.

- [ ] **Step 8.6: Commit**

---

## Task 9: Bills page

**Files:**
- Create: `src/pages/Bills.jsx`, `src/components/BillRow.jsx`, `src/components/MarkPaidSheet.jsx`

- [ ] **Step 9.1: BillRow**

Single row: bill name (left), amount (right top), due date + paid-by chip (right bottom). Sage check icon when paid, otherwise hairline circle.

- [ ] **Step 9.2: MarkPaidSheet**

BottomSheet with: amount confirm, paid_by select (Fernando/Erika/Both), paid_from select (Fernando acct / Erika acct / Shared savings), date (default today). "Mark paid" button.

- [ ] **Step 9.3: Bills page**

Filter chips at top: Upcoming · Overdue · Paid · All. Group by section. Tap row → MarkPaidSheet.

- [ ] **Step 9.4: Manual verification**

Mark a bill paid, see it move section, see alert clear if it was an overdue alert.

- [ ] **Step 9.5: Commit**

---

## Task 10: Spending page

**Files:**
- Create: `src/pages/Spending.jsx`, `src/components/QuickAddBar.jsx`, `src/components/ExpenseRow.jsx`

- [ ] **Step 10.1: QuickAddBar**

Fixed at bottom (above BottomNav). Text input on top, 6 chips below (Coffee · Breakfast · Lunch · Dinner · Date night · Family). Tap chip → mini-form (amount only). Text input → on submit, calls `parseQuickAdd`, shows confirm strip with editable category chips, save.

- [ ] **Step 10.2: ExpenseRow**

note (or category label if no note) + amount + small relative time ("2h ago").

- [ ] **Step 10.3: Spending page**

Top: eating-out featured card (large progress bar, today/this-week/this-month tallies).
Then category list cards.
Then "Recent" expense rows (last 20).

- [ ] **Step 10.4: Verify quick-add works end-to-end**

Type "Tacos $38" → see parser suggest eating_out → save → row appears, eating-out bar advances.

- [ ] **Step 10.5: Commit**

---

## Task 11: Savings page

**Files:**
- Create: `src/pages/Savings.jsx`, `src/components/SavingsGoalCard.jsx`, `src/components/UpdateBalanceSheet.jsx`

- [ ] **Step 11.1: SavingsGoalCard**

Goal name, current/target, progress bar (sage tone), monthly contribution. Tap to edit goal in sheet.

- [ ] **Step 11.2: UpdateBalanceSheet**

Big amount input, optional note, save. Writes new `savings_snapshots` row.

- [ ] **Step 11.3: Savings page**

Top card: total balance (Fraunces, large) + "Update balance" button + "Last updated X days ago".
Then list of goals.

- [ ] **Step 11.4: Verify**

Update balance, see it reflected on Snapshot too.

- [ ] **Step 11.5: Commit**

---

## Task 12: Check-in page

**Files:**
- Create: `src/pages/CheckIn.jsx`

- [ ] **Step 12.1: 5 prompt questions**

Each is a card with the question in Fraunces, answer chips below (Yes / No / On track / Watch it / etc.). State stored locally until "Save check-in" button.

- [ ] **Step 12.2: After save**

Confirmation: "Saved. See you next Sunday." → redirect to Snapshot, alert clears.

- [ ] **Step 12.3: Commit**

---

## Task 13: Settings page

**Files:**
- Create: `src/pages/Settings.jsx`

- [ ] **Step 13.1: Sections**

- Household name (editable)
- Income (rental + erika) — saves to `households.income` jsonb
- Category monthly limits (table of categories with editable limit)
- Members (list, read-only for MVP)
- Sign out button

- [ ] **Step 13.2: Commit**

---

## Task 14: GH Pages deploy docs

**Files:**
- Create: `docs/DEPLOY.md`, `.github/workflows/deploy.yml`

- [ ] **Step 14.1: DEPLOY.md step-by-step**

1. Create GH repo `our-money-board`
2. `git remote add origin ...`
3. Push to main
4. Repo Settings → Pages → Source: GitHub Actions
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` repo secrets
6. Workflow auto-runs on push
7. App available at `https://USER.github.io/our-money-board/`

- [ ] **Step 14.2: deploy.yml**

```yaml
name: Deploy
on: { push: { branches: [main] } }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
      - run: touch dist/.nojekyll && cp dist/index.html dist/404.html
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages, url: ${{ steps.d.outputs.page_url }} }
    steps:
      - id: d
        uses: actions/deploy-pages@v4
```

- [ ] **Step 14.3: Commit**

---

## Task 15: README

Top-level README covers: what this is, quick start (clone, npm install, set up Supabase via SETUP.md, npm run dev), folder layout, deploy via DEPLOY.md.

- [ ] **Step 15.1: Commit**

---

## Self-review checklist

- [x] Every spec section has a task that implements it
- [x] No "TBD" / "implement later"
- [x] Type names consistent across tasks (`computeAlerts`, `parseQuickAdd`, etc.)
- [x] `bills.paid_by` matches the value enum in MarkPaidSheet
- [x] Recurring generation lives in `useBills`, not in a cron — matches spec decision
- [x] Quick-add parser keyword list matches spec section 8
- [x] Alert keys include month/week tokens — matches spec section 7
