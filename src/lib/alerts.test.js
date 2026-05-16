import { describe, it, expect } from 'vitest'
import { computeAlerts } from './alerts.js'

const baseCtx = () => ({
  today: new Date('2026-05-16T12:00:00Z'),
  monthKey: '2026-05',
  weekKey: '2026-W20',
  bills: [],
  expensesByCategory: {},
  categories: [],
  lastSavingsSnapshotAt: new Date('2026-05-14T12:00:00Z'),
  hasCheckinThisWeek: true,
  dismissed: new Set()
})

describe('computeAlerts', () => {
  it('fires 75% threshold for eating_out', () => {
    const ctx = { ...baseCtx(),
      categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
      expensesByCategory: { eating_out: 225 }
    }
    const alerts = computeAlerts(ctx)
    expect(alerts.find(a => a.key === 'eating_out_75_2026-05')).toBeTruthy()
    expect(alerts.find(a => a.key === 'eating_out_50_2026-05')).toBeFalsy()
  })

  it('does not fire 75% when only at 50%', () => {
    const ctx = { ...baseCtx(),
      categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
      expensesByCategory: { eating_out: 160 }
    }
    const alerts = computeAlerts(ctx)
    expect(alerts.find(a => a.key === 'eating_out_50_2026-05')).toBeTruthy()
    expect(alerts.find(a => a.key === 'eating_out_75_2026-05')).toBeFalsy()
  })

  it('fires 100% over-budget alert', () => {
    const ctx = { ...baseCtx(),
      categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
      expensesByCategory: { eating_out: 320 }
    }
    const alerts = computeAlerts(ctx)
    const over = alerts.find(a => a.key === 'eating_out_100_2026-05')
    expect(over).toBeTruthy()
    expect(over.severity).toBe('over')
  })

  it('fires bill_due when within 3 days', () => {
    const ctx = { ...baseCtx(),
      bills: [{ id: 'b1', name: 'Car insurance', amount: 185, due_date: '2026-05-18', paid: false, autopay: false }]
    }
    const alerts = computeAlerts(ctx)
    expect(alerts.find(a => a.key === 'bill_b1_due')).toBeTruthy()
  })

  it('does not fire bill_due when more than 3 days away', () => {
    const ctx = { ...baseCtx(),
      bills: [{ id: 'b2', name: 'Mortgage', amount: 2200, due_date: '2026-05-25', paid: false, autopay: true }]
    }
    const alerts = computeAlerts(ctx)
    expect(alerts.find(a => a.key === 'bill_b2_due')).toBeFalsy()
  })

  it('fires bill_overdue when past due', () => {
    const ctx = { ...baseCtx(),
      bills: [{ id: 'b3', name: 'Mortgage', amount: 2200, due_date: '2026-05-01', paid: false }]
    }
    const alerts = computeAlerts(ctx)
    const ov = alerts.find(a => a.key === 'bill_b3_overdue')
    expect(ov).toBeTruthy()
    expect(ov.severity).toBe('over')
  })

  it('does not fire bill alerts for paid bills', () => {
    const ctx = { ...baseCtx(),
      bills: [{ id: 'b4', name: 'Internet', amount: 80, due_date: '2026-05-01', paid: true }]
    }
    expect(computeAlerts(ctx).length).toBe(0)
  })

  it('respects dismissed alerts', () => {
    const ctx = { ...baseCtx(),
      categories: [{ key: 'eating_out', label: 'Eating out', monthly_limit: 300 }],
      expensesByCategory: { eating_out: 225 },
      dismissed: new Set(['eating_out_75_2026-05'])
    }
    expect(computeAlerts(ctx).find(a => a.key === 'eating_out_75_2026-05')).toBeFalsy()
  })

  it('fires check-in alert on Sunday when not done', () => {
    const ctx = { ...baseCtx(),
      today: new Date('2026-05-17T12:00:00Z'), // Sunday
      hasCheckinThisWeek: false
    }
    expect(computeAlerts(ctx).find(a => a.key === 'checkin_2026-W20')).toBeTruthy()
  })

  it('does not fire check-in alert mid-week', () => {
    const ctx = { ...baseCtx(),
      today: new Date('2026-05-13T12:00:00Z'), // Wednesday
      hasCheckinThisWeek: false
    }
    expect(computeAlerts(ctx).find(a => a.key === 'checkin_2026-W20')).toBeFalsy()
  })

  it('fires savings stale alert when last snapshot > 7 days', () => {
    const ctx = { ...baseCtx(),
      lastSavingsSnapshotAt: new Date('2026-05-01T12:00:00Z')
    }
    expect(computeAlerts(ctx).find(a => a.key === 'savings_stale_2026-W20')).toBeTruthy()
  })

  it('sorts by severity: over > warn > info', () => {
    const ctx = { ...baseCtx(),
      categories: [
        { key: 'eating_out', label: 'Eating out', monthly_limit: 300 },
        { key: 'groceries',  label: 'Groceries',  monthly_limit: 700 }
      ],
      expensesByCategory: { eating_out: 225, groceries: 720 },
      bills: [{ id: 'b1', name: 'X', amount: 100, due_date: '2026-05-18', paid: false }]
    }
    const alerts = computeAlerts(ctx)
    const severities = alerts.map(a => a.severity)
    const order = { over: 0, warn: 1, info: 2 }
    for (let i = 1; i < severities.length; i++) {
      expect(order[severities[i]]).toBeGreaterThanOrEqual(order[severities[i - 1]])
    }
  })
})
