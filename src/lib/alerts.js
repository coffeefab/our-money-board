import { differenceInCalendarDays, parseISO, differenceInDays } from 'date-fns'

/**
 * computeAlerts — pure function that derives the current alert list.
 *
 * ctx shape:
 *   today: Date
 *   monthKey: string             — e.g. "2026-05"
 *   weekKey: string              — e.g. "2026-W20"
 *   bills: [{ id, name, due_date, paid }]
 *   expensesByCategory: { [catKey]: number }   — sum spent this month
 *   categories: [{ key, label, monthly_limit }]
 *   lastSavingsSnapshotAt: Date | null
 *   hasCheckinThisWeek: boolean
 *   dismissed: Set<string>
 *
 * Returns: Array<{ key, severity, title, body, dismissible }>
 *   severity in: 'info' | 'warn' | 'over'
 */
export function computeAlerts(ctx) {
  const alerts = []
  const { today, monthKey, weekKey, bills, expensesByCategory, categories,
          lastSavingsSnapshotAt, hasCheckinThisWeek, dismissed } = ctx

  // Spending category thresholds
  for (const cat of categories || []) {
    if (!cat.monthly_limit || cat.monthly_limit <= 0) continue
    const spent = Number(expensesByCategory?.[cat.key] || 0)
    const ratio = spent / cat.monthly_limit
    const pctOver100 = spent - cat.monthly_limit

    if (ratio >= 1.0) {
      alerts.push({
        key: `${cat.key}_100_${monthKey}`,
        severity: 'over',
        title: `${cat.label} is over budget`,
        body: `You're $${Math.ceil(pctOver100)} over the $${cat.monthly_limit} limit.`,
        dismissible: true
      })
    } else if (ratio >= 0.9) {
      alerts.push({
        key: `${cat.key}_90_${monthKey}`,
        severity: 'warn',
        title: `${cat.label} is at 90%`,
        body: `$${Math.floor(cat.monthly_limit - spent)} left for the rest of the month.`,
        dismissible: true
      })
    } else if (ratio >= 0.75) {
      alerts.push({
        key: `${cat.key}_75_${monthKey}`,
        severity: 'warn',
        title: `${cat.label} is at 75%`,
        body: `$${Math.floor(cat.monthly_limit - spent)} left this month.`,
        dismissible: true
      })
    } else if (ratio >= 0.5) {
      alerts.push({
        key: `${cat.key}_50_${monthKey}`,
        severity: 'info',
        title: `${cat.label} is at halfway`,
        body: `$${Math.floor(cat.monthly_limit - spent)} left this month.`,
        dismissible: true
      })
    }
  }

  // Bills due / overdue
  for (const bill of bills || []) {
    if (bill.paid) continue
    const due = typeof bill.due_date === 'string' ? parseISO(bill.due_date) : bill.due_date
    const diff = differenceInCalendarDays(due, today)
    if (diff < 0) {
      alerts.push({
        key: `bill_${bill.id}_overdue`,
        severity: 'over',
        title: `${bill.name} not marked paid`,
        body: `Was due ${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} ago. If you paid, mark it.`,
        dismissible: false
      })
    } else if (diff <= 3) {
      const when = diff === 0 ? 'today' : diff === 1 ? 'tomorrow' : `in ${diff} days`
      alerts.push({
        key: `bill_${bill.id}_due`,
        severity: 'warn',
        title: `${bill.name} is due ${when}`,
        body: `$${Number(bill.amount).toFixed(0)} ${bill.autopay ? '· autopay should clear' : 'needs to be paid'}.`,
        dismissible: true
      })
    }
  }

  // Weekly check-in (Sun or Mon, not yet done this week)
  const dow = today.getDay() // 0 Sun, 1 Mon
  if ((dow === 0 || dow === 1) && !hasCheckinThisWeek) {
    alerts.push({
      key: `checkin_${weekKey}`,
      severity: 'info',
      title: 'Quick money check-in',
      body: 'Five soft questions, about a minute. Helps both of you stay aligned.',
      dismissible: true
    })
  }

  // Stale savings snapshot
  if (lastSavingsSnapshotAt) {
    const days = differenceInDays(today, lastSavingsSnapshotAt)
    if (days >= 7) {
      alerts.push({
        key: `savings_stale_${weekKey}`,
        severity: 'info',
        title: 'Update savings when you have a sec',
        body: `Last checked ${days} days ago.`,
        dismissible: true
      })
    }
  } else {
    alerts.push({
      key: `savings_stale_${weekKey}`,
      severity: 'info',
      title: 'Set the savings starting balance',
      body: 'A number to start from — you can adjust later.',
      dismissible: true
    })
  }

  // Filter dismissed
  const filtered = alerts.filter(a => !dismissed?.has(a.key))

  // Sort: over > warn > info; within tier preserve insertion
  const order = { over: 0, warn: 1, info: 2 }
  filtered.sort((a, b) => order[a.severity] - order[b.severity])

  return filtered
}
