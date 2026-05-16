-- Our Money Board — seed data for the Espinoza household.
-- Prereqs (done manually in Supabase Studio before running this):
--   1. Run schema.sql.
--   2. Create two auth users (Authentication → Users → Add user):
--        - erika@example.com    (use a real email you control)
--        - fernando@example.com
--      Copy each user's UUID.
--   3. Replace ERIKA_USER_ID and FERNANDO_USER_ID below.
--
-- Then run this whole file in the SQL editor.

-- ── REPLACE THESE TWO LINES BEFORE RUNNING ───────────────────────
\set erika_user_id 'ERIKA_USER_ID'
\set fernando_user_id 'FERNANDO_USER_ID'
-- ─────────────────────────────────────────────────────────────────

do $$
declare
  hh_id uuid;
  erika_member uuid;
  fernando_member uuid;
  cat_eating_out uuid;
  cat_groceries uuid;
  cat_coffee uuid;
  cat_gas uuid;
  v_now timestamptz := now();
begin
  -- household
  insert into households (name, income)
  values ('Espinoza', '{"rental": 4500, "erika": 5800}'::jsonb)
  returning id into hh_id;

  -- members (replace the user_id strings with real UUIDs first)
  insert into members (household_id, user_id, display_name)
  values (hh_id, :'erika_user_id'::uuid, 'Erika')
  returning id into erika_member;

  insert into members (household_id, user_id, display_name)
  values (hh_id, :'fernando_user_id'::uuid, 'Fernando')
  returning id into fernando_member;

  -- categories
  insert into categories (household_id, key, label, monthly_limit, sort_order) values
    (hh_id, 'eating_out',  'Eating out',     300, 1),
    (hh_id, 'groceries',   'Groceries',      700, 2),
    (hh_id, 'coffee',      'Coffee',          60, 3),
    (hh_id, 'household',   'Household',      150, 4),
    (hh_id, 'gas',         'Gas',            200, 5),
    (hh_id, 'baby_family', 'Baby & family',  200, 6),
    (hh_id, 'church',      'Church',         200, 7),
    (hh_id, 'misc',        'Misc',           100, 8);

  select id into cat_eating_out from categories where household_id = hh_id and key = 'eating_out';
  select id into cat_groceries  from categories where household_id = hh_id and key = 'groceries';
  select id into cat_coffee     from categories where household_id = hh_id and key = 'coffee';
  select id into cat_gas        from categories where household_id = hh_id and key = 'gas';

  -- bill templates
  insert into bill_templates (household_id, name, amount, category, due_day, autopay, default_paid_by, default_paid_from) values
    (hh_id, 'Mortgage',         2200, 'housing',   1,  true,  'Fernando', 'fernando_acct'),
    (hh_id, 'Trash',              35, 'housing',   5,  true,  'Fernando', 'fernando_acct'),
    (hh_id, 'Internet',           80, 'utilities', 8,  true,  'Fernando', 'fernando_acct'),
    (hh_id, 'Phones',            130, 'utilities', 12, true,  'Erika',    'erika_acct'),
    (hh_id, 'Electric',          140, 'utilities', 15, true,  'Fernando', 'fernando_acct'),
    (hh_id, 'Water/sewer',        60, 'utilities', 18, true,  'Fernando', 'fernando_acct'),
    (hh_id, 'Car insurance',     185, 'transport', 20, false, 'Fernando', 'fernando_acct'),
    (hh_id, 'Student loans',     420, 'debt',      25, true,  'Fernando', 'fernando_acct');

  -- savings goals
  insert into savings_goals (household_id, name, target, current, monthly_contribution, sort_order) values
    (hh_id, 'Emergency fund',      15000, 8200, 400, 1),
    (hh_id, 'House projects',       5000, 1200, 150, 2),
    (hh_id, 'Baby & family fund',   3000,  450, 100, 3),
    (hh_id, 'Business buffer',      4000, 2100, 200, 4),
    (hh_id, 'Mortgage payoff',     50000, 3000, 250, 5);

  -- savings snapshot (4 days ago)
  insert into savings_snapshots (household_id, total_balance, note, recorded_at, recorded_by)
  values (hh_id, 13950, 'Initial seed', v_now - interval '4 days', erika_member);

  -- expenses spread across the last 14 days
  insert into expenses (household_id, amount, category, note, occurred_at, entered_by) values
    (hh_id, 38, 'eating_out', 'Tacos at Mario''s',     v_now - interval '13 days', erika_member),
    (hh_id, 72, 'eating_out', 'Sushi date',             v_now - interval '10 days', fernando_member),
    (hh_id, 54, 'eating_out', 'Brunch with parents',    v_now - interval  '7 days', erika_member),
    (hh_id, 88, 'eating_out', 'Date night',             v_now - interval  '4 days', fernando_member),
    (hh_id, 32, 'eating_out', 'Family meal',            v_now - interval  '2 days', erika_member),
    (hh_id,120, 'groceries',  'H Mart',                 v_now - interval '12 days', erika_member),
    (hh_id, 88, 'groceries',  'Trader Joe''s',          v_now - interval  '8 days', erika_member),
    (hh_id,210, 'groceries',  'Costco run',             v_now - interval  '3 days', fernando_member),
    (hh_id,  7, 'coffee',     'Latte',                  v_now - interval '11 days', erika_member),
    (hh_id,  6, 'coffee',     'Drip',                   v_now - interval  '9 days', fernando_member),
    (hh_id,  7, 'coffee',     'Cappuccino',             v_now - interval  '5 days', erika_member),
    (hh_id,  8, 'coffee',     'Latte',                  v_now - interval  '1 days', erika_member),
    (hh_id, 45, 'gas',        'Shell',                  v_now - interval  '9 days', fernando_member),
    (hh_id, 48, 'gas',        'Chevron',                v_now - interval  '2 days', fernando_member),
    (hh_id, 65, 'household',  'Target run',             v_now - interval  '6 days', erika_member),
    (hh_id, 22, 'household',  'Amazon — lightbulbs',    v_now - interval  '2 days', fernando_member);
end $$;
