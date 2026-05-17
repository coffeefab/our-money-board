// In-memory data store used when VITE_DEMO=true. Mirrors the Supabase schema's
// row shapes so hooks can treat it as a drop-in source. Mutations persist for
// the browser session only.

import { monthKey as currentMonthKey, billDueDateForMonth } from './dates.js'

const uid = (() => {
  let n = 1
  return prefix => `${prefix}-${String(n++).padStart(4, '0')}`
})()

const HOUSEHOLD_ID = 'hh-demo'

const ERIKA = { id: 'mem-erika', household_id: HOUSEHOLD_ID, user_id: 'user-erika', display_name: 'Erika' }
const FERNANDO = { id: 'mem-fernando', household_id: HOUSEHOLD_ID, user_id: 'user-fernando', display_name: 'Fernando' }

const household = {
  id: HOUSEHOLD_ID,
  name: 'Espinoza · Demo',
  income: { rental: 4500, erika: 5800 },
  created_at: new Date().toISOString()
}

const members = [ERIKA, FERNANDO]

const categories = [
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'eating_out',  label: 'Eating out',     monthly_limit: 300, sort_order: 1 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'groceries',   label: 'Groceries',      monthly_limit: 700, sort_order: 2 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'coffee',      label: 'Coffee',         monthly_limit:  60, sort_order: 3 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'household',   label: 'Household',      monthly_limit: 150, sort_order: 4 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'gas',         label: 'Gas',            monthly_limit: 200, sort_order: 5 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'baby_family', label: 'Baby & family',  monthly_limit: 200, sort_order: 6 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'church',      label: 'Church',         monthly_limit: 200, sort_order: 7 },
  { id: uid('cat'), household_id: HOUSEHOLD_ID, key: 'misc',        label: 'Misc',           monthly_limit: 100, sort_order: 8 }
]

const billTemplates = [
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Mortgage',       amount: 2200, category: 'housing',   due_day: 1,  autopay: true,  default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Trash',          amount:   35, category: 'housing',   due_day: 5,  autopay: true,  default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Internet',       amount:   80, category: 'utilities', due_day: 8,  autopay: true,  default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Phones',         amount:  130, category: 'utilities', due_day: 12, autopay: true,  default_paid_by: 'Erika',    default_paid_from: 'erika_acct',    active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Electric',       amount:  140, category: 'utilities', due_day: 15, autopay: true,  default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Water/sewer',    amount:   60, category: 'utilities', due_day: 18, autopay: true,  default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Car insurance',  amount:  185, category: 'transport', due_day: 20, autopay: false, default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true },
  { id: uid('tpl'), household_id: HOUSEHOLD_ID, name: 'Student loans',  amount:  420, category: 'debt',      due_day: 25, autopay: true,  default_paid_by: 'Fernando', default_paid_from: 'fernando_acct', active: true }
]

let bills = []

const generateBillsForMonth = mKey => {
  for (const t of billTemplates) {
    if (!t.active) continue
    if (bills.some(b => b.template_id === t.id && b.month_key === mKey)) continue
    bills.push({
      id: uid('bill'),
      household_id: HOUSEHOLD_ID,
      template_id: t.id,
      month_key: mKey,
      name: t.name,
      amount: t.amount,
      category: t.category,
      due_date: billDueDateForMonth(mKey, t.due_day),
      paid: false,
      paid_at: null,
      paid_by: null,
      paid_from: null,
      created_at: new Date().toISOString()
    })
  }
}

// Pre-populate current month and mark some as paid so the demo feels lived-in
const mKey = currentMonthKey()
generateBillsForMonth(mKey)
const today = new Date()
for (const b of bills) {
  const dueDate = new Date(b.due_date)
  if (dueDate < today) {
    // Mark past-due bills as paid except one to demonstrate the "overdue" alert
    if (b.name !== 'Car insurance') {
      b.paid = true
      b.paid_at = new Date(dueDate.getTime() + 24 * 3600 * 1000).toISOString()
      b.paid_by = b.template_id ? billTemplates.find(t => t.id === b.template_id)?.default_paid_by : 'Fernando'
      b.paid_from = b.template_id ? billTemplates.find(t => t.id === b.template_id)?.default_paid_from : 'fernando_acct'
    }
  }
}

const savingsGoals = [
  { id: uid('goal'), household_id: HOUSEHOLD_ID, name: 'Emergency fund',      target: 15000, current: 8200, monthly_contribution: 400, sort_order: 1 },
  { id: uid('goal'), household_id: HOUSEHOLD_ID, name: 'House projects',       target:  5000, current: 1200, monthly_contribution: 150, sort_order: 2 },
  { id: uid('goal'), household_id: HOUSEHOLD_ID, name: 'Baby & family fund',   target:  3000, current:  450, monthly_contribution: 100, sort_order: 3 },
  { id: uid('goal'), household_id: HOUSEHOLD_ID, name: 'Business buffer',      target:  4000, current: 2100, monthly_contribution: 200, sort_order: 4 },
  { id: uid('goal'), household_id: HOUSEHOLD_ID, name: 'Mortgage payoff',      target: 50000, current: 3000, monthly_contribution: 250, sort_order: 5 }
]

let savingsSnapshots = [
  {
    id: uid('snap'),
    household_id: HOUSEHOLD_ID,
    total_balance: 13950,
    note: 'Initial seed',
    recorded_at: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    recorded_by: ERIKA.id
  }
]

const ago = days => new Date(Date.now() - days * 24 * 3600 * 1000).toISOString()

let expenses = [
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  38, category: 'eating_out', note: "Tacos at Mario's",  occurred_at: ago(13), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  72, category: 'eating_out', note: 'Sushi date',         occurred_at: ago(10), entered_by: FERNANDO.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  54, category: 'eating_out', note: 'Brunch with parents', occurred_at: ago( 7), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  88, category: 'eating_out', note: 'Date night',         occurred_at: ago( 4), entered_by: FERNANDO.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  32, category: 'eating_out', note: 'Family meal',        occurred_at: ago( 2), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount: 120, category: 'groceries',  note: 'H Mart',             occurred_at: ago(12), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  88, category: 'groceries',  note: "Trader Joe's",       occurred_at: ago( 8), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount: 210, category: 'groceries',  note: 'Costco run',         occurred_at: ago( 3), entered_by: FERNANDO.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:   7, category: 'coffee',     note: 'Latte',              occurred_at: ago(11), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:   6, category: 'coffee',     note: 'Drip',               occurred_at: ago( 9), entered_by: FERNANDO.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:   7, category: 'coffee',     note: 'Cappuccino',         occurred_at: ago( 5), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:   8, category: 'coffee',     note: 'Latte',              occurred_at: ago( 1), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  45, category: 'gas',        note: 'Shell',              occurred_at: ago( 9), entered_by: FERNANDO.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  48, category: 'gas',        note: 'Chevron',            occurred_at: ago( 2), entered_by: FERNANDO.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  65, category: 'household',  note: 'Target run',         occurred_at: ago( 6), entered_by: ERIKA.id },
  { id: uid('exp'), household_id: HOUSEHOLD_ID, amount:  22, category: 'household',  note: 'Amazon — lightbulbs', occurred_at: ago( 2), entered_by: FERNANDO.id }
]

let checkins = []
let dismissals = new Set()

const memberById = id => members.find(m => m.id === id)

export const demoStore = {
  // ── User / household ────────────────────────────────────────────
  fakeUser: { id: ERIKA.user_id, email: 'demo@example.com' },
  household: () => household,
  member: () => ERIKA,
  members: () => [...members],

  // ── Bills ───────────────────────────────────────────────────────
  ensureMonth(mKey) {
    generateBillsForMonth(mKey)
  },
  getBills(mKey) {
    this.ensureMonth(mKey)
    return bills
      .filter(b => b.month_key === mKey)
      .map(b => {
        const tpl = b.template_id ? billTemplates.find(t => t.id === b.template_id) : null
        return {
          ...b,
          autopay: !!tpl?.autopay,
          default_paid_by: tpl?.default_paid_by || null,
          default_paid_from: tpl?.default_paid_from || null
        }
      })
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
  },
  markPaid({ id, paid_by, paid_from, paid_at }) {
    const b = bills.find(x => x.id === id)
    if (!b) return
    b.paid = true
    b.paid_by = paid_by
    b.paid_from = paid_from
    b.paid_at = paid_at || new Date().toISOString()
  },
  markUnpaid(id) {
    const b = bills.find(x => x.id === id)
    if (!b) return
    b.paid = false
    b.paid_at = null
    b.paid_by = null
    b.paid_from = null
  },

  // ── Bill templates + one-off bills ──────────────────────────────
  getTemplates() {
    return billTemplates.filter(t => t.active).slice()
  },
  createTemplate(input) {
    const tpl = {
      id: uid('tpl'),
      household_id: HOUSEHOLD_ID,
      name: input.name,
      amount: Number(input.amount) || 0,
      category: input.category || 'misc',
      due_day: Number(input.due_day) || 1,
      autopay: !!input.autopay,
      default_paid_by: input.default_paid_by || null,
      default_paid_from: input.default_paid_from || null,
      active: true
    }
    billTemplates.push(tpl)
    return tpl
  },
  updateTemplate({ id, ...patch }) {
    const t = billTemplates.find(x => x.id === id)
    if (!t) return
    if (patch.amount !== undefined) patch.amount = Number(patch.amount) || 0
    if (patch.due_day !== undefined) patch.due_day = Number(patch.due_day) || 1
    Object.assign(t, patch)
    // Cascade non-paid bills in current/future months so changes appear immediately
    for (const b of bills) {
      if (b.template_id === id && !b.paid) {
        if (patch.name !== undefined) b.name = patch.name
        if (patch.amount !== undefined) b.amount = patch.amount
        if (patch.category !== undefined) b.category = patch.category
        if (patch.due_day !== undefined) {
          b.due_date = billDueDateForMonth(b.month_key, patch.due_day)
        }
      }
    }
  },
  deleteTemplate(id) {
    // Soft-delete the template and remove unpaid bills tied to it
    const t = billTemplates.find(x => x.id === id)
    if (t) t.active = false
    bills = bills.filter(b => !(b.template_id === id && !b.paid))
  },
  createOneOffBill({ name, amount, category, due_date, paid }) {
    const due = due_date || new Date().toISOString().slice(0, 10)
    const mKey = due.slice(0, 7)
    const row = {
      id: uid('bill'),
      household_id: HOUSEHOLD_ID,
      template_id: null,
      month_key: mKey,
      name,
      amount: Number(amount) || 0,
      category: category || 'misc',
      due_date: due,
      paid: !!paid,
      paid_at: paid ? new Date().toISOString() : null,
      paid_by: null,
      paid_from: null,
      created_at: new Date().toISOString()
    }
    bills.push(row)
    return row
  },
  deleteBill(id) {
    bills = bills.filter(b => b.id !== id)
  },

  // ── Expenses ────────────────────────────────────────────────────
  getExpenses({ start, end }) {
    return expenses
      .filter(e => {
        const t = new Date(e.occurred_at).getTime()
        return t >= start.getTime() && t <= end.getTime()
      })
      .map(e => ({
        ...e,
        entered_by_member: e.entered_by ? { display_name: memberById(e.entered_by)?.display_name } : null
      }))
      .sort((a, b) => new Date(b.occurred_at) - new Date(a.occurred_at))
  },
  addExpense({ amount, category, note, occurred_at, entered_by }) {
    const row = {
      id: uid('exp'),
      household_id: HOUSEHOLD_ID,
      amount,
      category,
      note: note || null,
      occurred_at: occurred_at || new Date().toISOString(),
      entered_by: entered_by || ERIKA.id
    }
    expenses.unshift(row)
    return row
  },
  deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id)
  },

  // ── Categories ──────────────────────────────────────────────────
  getCategories() {
    return [...categories].sort((a, b) => a.sort_order - b.sort_order)
  },
  updateLimit({ id, monthly_limit }) {
    const c = categories.find(x => x.id === id)
    if (c) c.monthly_limit = monthly_limit
  },

  // ── Savings ─────────────────────────────────────────────────────
  getGoals() {
    return [...savingsGoals].sort((a, b) => a.sort_order - b.sort_order)
  },
  updateGoal({ id, ...patch }) {
    const g = savingsGoals.find(x => x.id === id)
    if (g) Object.assign(g, patch)
  },
  getLatestSnapshot() {
    return savingsSnapshots
      .slice()
      .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at))[0] || null
  },
  recordSnapshot({ total_balance, note, recorded_by }) {
    savingsSnapshots.push({
      id: uid('snap'),
      household_id: HOUSEHOLD_ID,
      total_balance,
      note: note || null,
      recorded_at: new Date().toISOString(),
      recorded_by: recorded_by || ERIKA.id
    })
  },

  // ── Check-ins ───────────────────────────────────────────────────
  getCheckin(wKey) {
    return checkins.find(c => c.week_key === wKey) || null
  },
  saveCheckin({ week_key, answers, notes, completed_by }) {
    const idx = checkins.findIndex(c => c.week_key === week_key)
    const row = {
      id: idx >= 0 ? checkins[idx].id : uid('chk'),
      household_id: HOUSEHOLD_ID,
      week_key,
      completed_by: completed_by || ERIKA.id,
      notes: notes || null,
      answers: answers || {},
      created_at: new Date().toISOString()
    }
    if (idx >= 0) checkins[idx] = row
    else checkins.push(row)
  },

  // ── Alert dismissals ────────────────────────────────────────────
  getDismissals() {
    return new Set(dismissals)
  },
  dismiss(key) {
    dismissals.add(key)
  },

  // ── Settings ────────────────────────────────────────────────────
  updateHousehold({ name, income }) {
    if (name !== undefined) household.name = name
    if (income !== undefined) household.income = income
  }
}
