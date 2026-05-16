-- Our Money Board — Supabase schema
-- Run this in the SQL editor of a fresh Supabase project.
-- All app tables have household_id and are protected by RLS:
-- "you can read/write a row only if you are a member of that household."

create extension if not exists "uuid-ossp";

-- ============================================================
-- households
-- ============================================================
create table if not exists households (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  income jsonb not null default '{"rental": 0, "erika": 0}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- members (links auth.users to a household)
-- ============================================================
create table if not exists members (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now(),
  unique (household_id, user_id)
);

create index if not exists idx_members_user on members(user_id);
create index if not exists idx_members_household on members(household_id);

-- helper: is auth.uid() a member of household h?
create or replace function is_household_member(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from members
    where members.household_id = h
      and members.user_id = auth.uid()
  );
$$;

-- ============================================================
-- bill_templates (recurring definitions)
-- ============================================================
create table if not exists bill_templates (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  amount numeric(10,2) not null,
  category text not null default 'misc',
  due_day int not null check (due_day between 1 and 31),
  autopay boolean not null default false,
  default_paid_by text,
  default_paid_from text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_bill_templates_household on bill_templates(household_id);

-- ============================================================
-- bills (per-month instances)
-- ============================================================
create table if not exists bills (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  template_id uuid references bill_templates(id) on delete set null,
  month_key text not null,
  name text not null,
  amount numeric(10,2) not null,
  category text not null default 'misc',
  due_date date not null,
  paid boolean not null default false,
  paid_at timestamptz,
  paid_by text,
  paid_from text,
  created_at timestamptz not null default now()
);
create unique index if not exists uq_bills_template_month on bills(template_id, month_key) where template_id is not null;
create index if not exists idx_bills_household_month on bills(household_id, month_key);

-- ============================================================
-- expenses
-- ============================================================
create table if not exists expenses (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  amount numeric(10,2) not null,
  category text not null,
  note text,
  occurred_at timestamptz not null default now(),
  entered_by uuid references members(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_expenses_household_occurred on expenses(household_id, occurred_at);
create index if not exists idx_expenses_household_category on expenses(household_id, category);

-- ============================================================
-- categories (monthly limits)
-- ============================================================
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  key text not null,
  label text not null,
  monthly_limit numeric(10,2) not null default 0,
  sort_order int not null default 0,
  unique (household_id, key)
);
create index if not exists idx_categories_household on categories(household_id);

-- ============================================================
-- savings_goals
-- ============================================================
create table if not exists savings_goals (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  target numeric(12,2) not null default 0,
  current numeric(12,2) not null default 0,
  monthly_contribution numeric(10,2) not null default 0,
  sort_order int not null default 0
);
create index if not exists idx_savings_goals_household on savings_goals(household_id);

-- ============================================================
-- savings_snapshots (log of total balance over time)
-- ============================================================
create table if not exists savings_snapshots (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  total_balance numeric(12,2) not null,
  note text,
  recorded_at timestamptz not null default now(),
  recorded_by uuid references members(id) on delete set null
);
create index if not exists idx_savings_snapshots_household on savings_snapshots(household_id, recorded_at desc);

-- ============================================================
-- checkins
-- ============================================================
create table if not exists checkins (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  week_key text not null,
  completed_by uuid references members(id) on delete set null,
  notes text,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (household_id, week_key)
);
create index if not exists idx_checkins_household_week on checkins(household_id, week_key);

-- ============================================================
-- alert_dismissals
-- ============================================================
create table if not exists alert_dismissals (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  alert_key text not null,
  dismissed_at timestamptz not null default now(),
  unique (household_id, alert_key)
);
create index if not exists idx_alert_dismissals_household on alert_dismissals(household_id);

-- ============================================================
-- RLS: enable on every table
-- ============================================================
alter table households enable row level security;
alter table members enable row level security;
alter table bill_templates enable row level security;
alter table bills enable row level security;
alter table expenses enable row level security;
alter table categories enable row level security;
alter table savings_goals enable row level security;
alter table savings_snapshots enable row level security;
alter table checkins enable row level security;
alter table alert_dismissals enable row level security;

-- households: a user can read/update only their household
drop policy if exists "household read" on households;
create policy "household read" on households for select
  using (is_household_member(id));
drop policy if exists "household update" on households;
create policy "household update" on households for update
  using (is_household_member(id));

-- members: a user can read members of their household
drop policy if exists "members read" on members;
create policy "members read" on members for select
  using (is_household_member(household_id));

-- generic policy maker for the remaining 8 household-scoped tables
do $$
declare t text;
begin
  foreach t in array array[
    'bill_templates','bills','expenses','categories',
    'savings_goals','savings_snapshots','checkins','alert_dismissals'
  ] loop
    execute format('drop policy if exists "%I read" on %I', t, t);
    execute format('create policy "%I read" on %I for select using (is_household_member(household_id))', t, t);
    execute format('drop policy if exists "%I insert" on %I', t, t);
    execute format('create policy "%I insert" on %I for insert with check (is_household_member(household_id))', t, t);
    execute format('drop policy if exists "%I update" on %I', t, t);
    execute format('create policy "%I update" on %I for update using (is_household_member(household_id))', t, t);
    execute format('drop policy if exists "%I delete" on %I', t, t);
    execute format('create policy "%I delete" on %I for delete using (is_household_member(household_id))', t, t);
  end loop;
end $$;
