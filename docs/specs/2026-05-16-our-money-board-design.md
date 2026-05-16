# Our Money Board — Design Spec
Date: 2026-05-16
Status: Approved (sections 1-3)

## Purpose

A private, shared household money app for Erika and Fernando. Not a budgeting app — a **shared visibility** app. We have separate accounts and split responsibilities; we lack a single place to see what bills are paid, what's safe to spend, and how eating-out is tracking.

## Product principles

- Shared visibility over perfect accounting
- Warm and simple, not corporate
- Lightweight, low-maintenance
- Mobile-first
- Real-life married household management
- Awareness and behavior change, not guilt or over-tracking
- Minimize manual work without bank access

## Out of scope (MVP)

- Bank linking (Plaid, etc.)
- CSV import
- Push notifications
- Recurring savings auto-deposits
- Multiple households
- Year-over-year analytics

---

## 1. Architecture

**Frontend**
- React 18 + Vite
- Tailwind CSS
- HashRouter (mandatory for GitHub Pages — server cannot rewrite routes)
- TanStack Query for server cache and mutations
- Zustand for tiny UI-only state (open sheets, optimistic toggles)
- `date-fns` for month/week math

**Backend: Supabase free tier**
- Auth: email + password (no magic links — mobile UX is worse)
- Postgres with Row Level Security
- No edge functions for MVP
- No realtime subscriptions for MVP (refetch on focus is enough for two users)

**Hosting**
- GitHub Pages, static build
- `base` in `vite.config.js` set to `/our-money-board/`
- 404.html copy of index.html for refresh handling (HashRouter sidesteps this but include anyway)

**Key non-obvious decisions**
- **Recurring bills**: no cron. On first load each month, client generates missing `bills` rows from `bill_templates` for the current `month_key`. Idempotent via unique constraint.
- **Quick-add parser**: pure regex in browser. No LLM API. Falls back to "misc" with one-tap correction chip.
- **Alerts**: computed on render. Only dismissals are persisted.
- **Income**: stored as JSON on the household row (`{rental, erika}`). Editable in settings. Avoids over-engineering an income table for two known sources.
- **Safe-to-spend**: prorated weekly from remaining flex budget. Tap to expand the math.

---

## 2. Database schema

All tables have `household_id` and RLS policy: `auth.uid() IN (SELECT user_id FROM members WHERE household_id = row.household_id)`.

### households
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| name | text | "Espinoza" |
| income | jsonb | `{ "rental": 4500, "erika": 5800 }` |
| created_at | timestamptz | |

### members
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| user_id | uuid fk | → auth.users |
| display_name | text | "Erika" / "Fernando" |
| created_at | timestamptz | |

### bill_templates
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| name | text | "Mortgage" |
| amount | numeric | |
| category | text | |
| due_day | int | 1–31 |
| autopay | boolean | |
| default_paid_by | text | Fernando / Erika / Both |
| default_paid_from | text | fernando_acct / erika_acct / shared_savings |
| active | boolean | |

### bills
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| template_id | uuid fk null | null = one-off |
| month_key | text | "2026-05" |
| name | text | |
| amount | numeric | |
| category | text | |
| due_date | date | |
| paid | boolean | |
| paid_at | timestamptz null | |
| paid_by | text null | |
| paid_from | text null | |

UNIQUE (template_id, month_key)

### expenses
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| amount | numeric | |
| category | text | |
| note | text null | |
| occurred_at | timestamptz | |
| entered_by | uuid fk | → members |

### categories
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| key | text | "eating_out" |
| label | text | "Eating out" |
| monthly_limit | numeric | |
| sort_order | int | |

### savings_goals
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| name | text | "Emergency fund" |
| target | numeric | |
| current | numeric | |
| monthly_contribution | numeric | |
| sort_order | int | |

### savings_snapshots
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| total_balance | numeric | |
| note | text null | |
| recorded_at | timestamptz | |
| recorded_by | uuid fk | → members |

### checkins
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| week_key | text | ISO "2026-W20" |
| completed_by | uuid fk | → members |
| notes | text null | |
| answers | jsonb | `{ bills_cleared, eating_out_pace, large_upcoming, on_track }` |
| created_at | timestamptz | |

### alert_dismissals
| col | type | notes |
|---|---|---|
| id | uuid pk | |
| household_id | uuid fk | |
| alert_key | text | "eating_out_75_2026-05" |
| dismissed_at | timestamptz | |

---

## 3. UI system (Warm Paper)

### Tokens
```
paper       #F5EFE6  page background
paper-soft  #EFE7DA  card alt
ink         #1F1B16  text primary
ink-soft    #6B5F52  text secondary
accent      #B5573A  terracotta — money, CTAs
accent-soft #E8D3C7  fill for under-budget bars
sage        #7A8C6B  positive (under budget, paid)
clay        #C8956D  approaching limit
hairline    #D9CFC0  subtle borders
```

### Type
- Display: **Fraunces** 600 — page titles, money amounts
- Body: **Inter Tight** 400/500/600 — everything else
- Scale: 12 / 14 / 16 / 20 / 28 / 40

### Components
- Card: cream paper, hairline border, no shadow, `rounded-2xl`, `p-5`
- ProgressBar: 8px high, terracotta fill on accent-soft track
- Button primary: terracotta bg, paper text, `rounded-full`, 44pt minimum tap
- BottomNav: 64px tall, 5 icons + labels, terracotta when active
- AlertCard: paper-soft bg with terracotta left border (4px), dismiss × on right

---

## 4. App structure

```
our-money-board/
├── public/
│   └── 404.html
├── docs/
│   ├── DEPLOY.md
│   ├── SETUP.md
│   └── specs/
│       └── 2026-05-16-our-money-board-design.md
├── supabase/
│   ├── schema.sql
│   └── seed.sql
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── lib/
│   │   ├── supabase.js
│   │   ├── parseQuickAdd.js
│   │   ├── format.js
│   │   └── dates.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useHousehold.js
│   │   ├── useBills.js
│   │   ├── useExpenses.js
│   │   ├── useCategories.js
│   │   ├── useSavings.js
│   │   ├── useCheckins.js
│   │   └── useAlerts.js
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Card.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Toggle.jsx
│   │   │   └── BottomSheet.jsx
│   │   ├── TopBar.jsx
│   │   ├── BottomNav.jsx
│   │   ├── AlertCard.jsx
│   │   ├── BillRow.jsx
│   │   ├── ExpenseRow.jsx
│   │   ├── CategoryProgress.jsx
│   │   ├── SavingsGoalCard.jsx
│   │   ├── QuickAddBar.jsx
│   │   └── SafeToSpendCard.jsx
│   └── pages/
│       ├── Snapshot.jsx
│       ├── Bills.jsx
│       ├── Spending.jsx
│       ├── Savings.jsx
│       ├── CheckIn.jsx
│       ├── Settings.jsx
│       └── Login.jsx
├── index.html
├── vite.config.js
├── tailwind.config.js
├── package.json
└── .gitignore
```

---

## 5. User flows

### First-time login
1. Land on `/#/login`
2. Email + password (account created in Supabase Studio manually for now)
3. After auth, app looks up `members.user_id` → gets household_id
4. If no member row → "Ask Fernando/Erika to invite you" screen
5. Otherwise → redirect to `/`

### Mark bill paid
1. Snapshot or Bills page → tap a bill row
2. Bottom sheet: confirm amount, who paid, from which account, date
3. Save → row updates, alert auto-clears, progress on Snapshot updates

### Log eating-out
1. Spending page → tap "🍝 Dinner" chip
2. Enter amount, optional note ("Tacos at Mario's")
3. Save → category bar updates, alert fires if crossing 50/75/90/100

### Quick-add via text
1. Spending page → focus text input → "Tacos $38"
2. Parser extracts amount=38, category=eating_out (no keyword for "tacos" so use "out" heuristic — actually "tacos" matches via keyword list), note="Tacos"
3. Confirm chip strip shows below input ("Save as Eating out?")
4. Tap save

### Weekly check-in
1. Sunday morning, alert appears on Snapshot
2. Tap → /checkin with 5 yes/no/track questions
3. Save → row in `checkins`, alert clears for that ISO week

### Update savings
1. Savings page → "Update balance"
2. Sheet: enter total balance, optional note
3. Save → new `savings_snapshots` row; "last updated" timestamp on card

---

## 6. Dashboard logic (Snapshot)

```
totalIncome    = household.income.rental + household.income.erika
billsDue       = sum(bills WHERE month_key = current_month)
billsPaid      = sum(bills WHERE month_key = current_month AND paid)
billsRemaining = billsDue - billsPaid

eatingOutSpent = sum(expenses WHERE category='eating_out' AND month=current)
eatingOutLimit = categories.eating_out.monthly_limit
eatingOutPct   = eatingOutSpent / eatingOutLimit

groceriesSpent = sum(expenses WHERE category='groceries' AND month=current)

savingsBalance       = latest(savings_snapshots).total_balance
savingsLastUpdatedAt = latest(savings_snapshots).recorded_at

flexLimit       = sum(categories.monthly_limit)
flexSpentMTD    = sum(expenses WHERE month=current)
flexRemainingMo = flexLimit - flexSpentMTD
weeksLeft       = ceil((endOfMonth - today) / 7 days)
safeToSpend     = max(0, flexRemainingMo / weeksLeft)
```

---

## 7. Alert logic

`useAlerts()` returns array sorted by severity. Each alert has `key`, `tone`, `title`, `body`, `dismissible`.

| Trigger | Key | Severity |
|---|---|---|
| category spent / limit ≥ 0.50, < 0.75 | `{cat}_50_{month}` | info |
| category spent / limit ≥ 0.75, < 0.90 | `{cat}_75_{month}` | warn |
| category spent / limit ≥ 0.90, < 1.00 | `{cat}_90_{month}` | warn |
| category spent / limit ≥ 1.00 | `{cat}_100_{month}` | over |
| bill due in ≤ 3 days, unpaid | `bill_{id}_due` | warn |
| bill past due, unpaid | `bill_{id}_overdue` | over |
| today is Sun/Mon, no checkin for week | `checkin_{week}` | info |
| no savings snapshot in ≥ 7 days | `savings_stale_{week}` | info |

Alert keys include month/week so they re-fire across periods. Dismissals persist.

Tone rules:
- Never red. Use accent terracotta for warn, sage for positive states. Severity "over" uses a darker terracotta, not red.
- Body text is matter-of-fact, no exclamation marks, no judgment.

---

## 8. Quick-add parser

`parseQuickAdd(text) → { amount, category, note }`

Steps:
1. First number match (with optional `$`) → amount
2. Lowercase remainder, scan for category keywords:
   - eating_out: taco, dinner, lunch, breakfast, restaurant, brunch, sushi, pizza, burger, eat out, ate out
   - coffee: coffee, latte, starbucks, espresso, cappuccino
   - groceries: grocer, hmart, costco, trader, safeway, kroger, market
   - gas: gas, shell, chevron, fuel, exxon
   - household: target, ikea, amazon, household
   - baby_family: baby, diaper, formula, kids, daycare
   - church: church, tithe, offering, giving
3. If no keyword: category = `misc`
4. Remaining text (with amount and keyword stripped) = note (trimmed; null if empty)

UI: show parsed chip strip below input. Tap any chip to override.

---

## 9. Seed data (realistic for Espinoza household)

**Categories** (monthly_limit)
- eating_out 300, groceries 700, coffee 60, household 150, gas 200, baby_family 200, church 200, misc 100

**Bill templates**
- Mortgage 2200, Fernando, autopay, due 1
- Electric 140, Fernando, autopay, due 15
- Water/sewer 60, Fernando, autopay, due 18
- Internet 80, Fernando, autopay, due 8
- Phones 130, Erika, autopay, due 12
- Car insurance 185, Fernando, due 20 (no autopay)
- Student loans 420, Fernando, autopay, due 25
- Trash 35, Fernando, autopay, due 5

**Savings goals**
- Emergency fund: 15000 / 8200, +400/mo
- House projects: 5000 / 1200, +150/mo
- Baby & family fund: 3000 / 450, +100/mo
- Business buffer: 4000 / 2100, +200/mo
- Mortgage payoff (extra): 50000 / 3000, +250/mo

**Savings snapshot**: 13950, 4 days ago

**Expenses (last 2 weeks)**
- eating_out: tacos 38, sushi 72, brunch 54, date night 88, family meal 32 = 284
- groceries: hmart 120, trader 88, costco 210 = 418
- coffee: 4 entries at ~7 each = 28
- gas: 2 fills at ~45 = 90
- household: target run 65, amazon 22 = 87

**Income**: rental 4500, erika 5800 (total 10300)

---

## 10. MVP roadmap

1. M0 — Scaffold (Vite, Tailwind, fonts, tokens, router)
2. M1 — Supabase schema + RLS + seed loaded
3. M2 — Auth flow (login, member lookup, gated routes)
4. M3 — Snapshot read-only
5. M4 — Bills (list, mark paid, recurring generation)
6. M5 — Spending (categories, quick-add chips, parser)
7. M6 — Savings (goals, snapshots)
8. M7 — Check-in
9. M8 — Alerts engine + dismissals
10. M9 — Settings (income, category limits)
11. M10 — Deploy to GitHub Pages

---

## 11. Post-MVP wishlist

- CSV import for monthly bank statement reconciliation
- Per-bill notes ("Erika paid because Fernando's card was declined")
- PWA + service worker for true mobile install + push
- Weekly "money mood" emoji per member
- Eating-out trend chart (rolling 6 months)
- Goal completion celebration animation
- Apple Wallet pass for safe-to-spend (stretch)
- A "Did you eat at home today?" daily streak counter
