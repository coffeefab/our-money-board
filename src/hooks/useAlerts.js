import { useMemo } from 'react'
import { computeAlerts } from '../lib/alerts.js'
import { monthKey, weekKey } from '../lib/dates.js'
import { useBills } from './useBills.js'
import { useExpenses } from './useExpenses.js'
import { useCategories } from './useCategories.js'
import { useSavings } from './useSavings.js'
import { useCheckins } from './useCheckins.js'
import { useAlertDismissals } from './useAlertDismissals.js'

export function useAlerts(householdId) {
  const { bills } = useBills(householdId)
  const { byCategory } = useExpenses(householdId)
  const { categories } = useCategories(householdId)
  const { snapshot } = useSavings(householdId)
  const { hasCheckin } = useCheckins(householdId)
  const { dismissed, dismiss } = useAlertDismissals(householdId)

  const alerts = useMemo(
    () =>
      computeAlerts({
        today: new Date(),
        monthKey: monthKey(),
        weekKey: weekKey(),
        bills,
        expensesByCategory: byCategory,
        categories,
        lastSavingsSnapshotAt: snapshot ? new Date(snapshot.recorded_at) : null,
        hasCheckinThisWeek: hasCheckin,
        dismissed
      }),
    [bills, byCategory, categories, snapshot, hasCheckin, dismissed]
  )

  return { alerts, dismiss }
}
