import { Link } from 'react-router-dom'
import AlertCard from '../components/AlertCard.jsx'
import SafeToSpendCard from '../components/SafeToSpendCard.jsx'
import StatTile from '../components/StatTile.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useBills } from '../hooks/useBills.js'
import { useExpenses } from '../hooks/useExpenses.js'
import { useCategories } from '../hooks/useCategories.js'
import { useSavings } from '../hooks/useSavings.js'
import { useAlerts } from '../hooks/useAlerts.js'
import { money } from '../lib/format.js'
import { formatRelative } from '../lib/dates.js'

export default function Snapshot() {
  const { householdId, loading: hhLoading } = useHousehold()
  const { bills } = useBills(householdId)
  const { byCategory } = useExpenses(householdId)
  const { categories } = useCategories(householdId)
  const { snapshot, goals } = useSavings(householdId)
  const { alerts, dismiss } = useAlerts(householdId)

  if (hhLoading) return <Loading />
  if (!householdId) return <NoMembership />

  const billsTotal = bills.reduce((s, b) => s + Number(b.amount), 0)
  const billsCount = bills.length
  const billsPaidCount = bills.filter(b => b.paid).length
  const billsRemaining = bills.filter(b => !b.paid).reduce((s, b) => s + Number(b.amount), 0)

  const flexLimit = categories.reduce((s, c) => s + Number(c.monthly_limit || 0), 0)
  const flexSpentMTD = Object.values(byCategory).reduce((s, n) => s + n, 0)

  const eatingOutCat = categories.find(c => c.key === 'eating_out')
  const eatingOutSpent = byCategory.eating_out || 0
  const groceriesCat = categories.find(c => c.key === 'groceries')
  const groceriesSpent = byCategory.groceries || 0

  const otherCats = categories.filter(c => !['eating_out', 'groceries'].includes(c.key))

  const savingsTotal = snapshot ? Number(snapshot.total_balance) : goals.reduce((s, g) => s + Number(g.current), 0)

  return (
    <div className="space-y-3 pt-1">
      <SafeToSpendCard flexLimit={flexLimit} flexSpentMTD={flexSpentMTD} />

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.slice(0, 3).map(a => (
            <AlertCard key={a.key} alert={a} onDismiss={dismiss.mutate} />
          ))}
          {alerts.length > 3 && (
            <div className="text-xs text-ink-soft px-1">+{alerts.length - 3} more</div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <StatTile
          to="/bills"
          eyebrow="Bills"
          value={`${billsPaidCount} / ${billsCount}`}
          progressValue={billsPaidCount}
          progressMax={Math.max(1, billsCount)}
          progressTone="sage"
          caption={billsRemaining > 0 ? `${money(billsRemaining)} remaining` : 'All paid'}
        />
        {eatingOutCat && (
          <StatTile
            to="/spending"
            eyebrow="Eating out"
            value={money(eatingOutSpent)}
            progressValue={eatingOutSpent}
            progressMax={eatingOutCat.monthly_limit}
            tone="soft"
            caption={eatingOutSpent > eatingOutCat.monthly_limit
              ? `${money(eatingOutSpent - eatingOutCat.monthly_limit)} over`
              : `${money(eatingOutCat.monthly_limit - eatingOutSpent)} left`}
          />
        )}
        {groceriesCat && (
          <StatTile
            to="/spending"
            eyebrow="Groceries"
            value={money(groceriesSpent)}
            progressValue={groceriesSpent}
            progressMax={groceriesCat.monthly_limit}
            caption={`of ${money(groceriesCat.monthly_limit)}`}
          />
        )}
        <StatTile
          to="/savings"
          eyebrow="Savings"
          value={money(savingsTotal)}
          caption={snapshot ? formatRelative(snapshot.recorded_at) : 'No snapshot yet'}
        />
      </div>

      {otherCats.length > 0 && (
        <div className="bg-paper border border-hairline rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="label-eyebrow">Other spending</div>
            <Link to="/spending" className="text-xs text-accent">View →</Link>
          </div>
          <div className="space-y-2.5">
            {otherCats.map(c => {
              const spent = byCategory[c.key] || 0
              const ratio = c.monthly_limit > 0 ? spent / c.monthly_limit : 0
              return (
                <div key={c.id} className="flex items-center gap-3">
                  <div className="text-[13px] text-ink w-24 shrink-0 truncate">{c.label}</div>
                  <div className="flex-1">
                    <ProgressBar value={spent} max={c.monthly_limit} height="h-1.5" />
                  </div>
                  <div className="text-[11px] text-ink-soft tabular-nums w-16 text-right">
                    {money(spent)}{c.monthly_limit > 0 && <span className="text-ink-faint">/{money(c.monthly_limit)}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function Loading() {
  return (
    <div className="pt-16 flex items-center justify-center text-ink-soft text-sm">
      Loading your board…
    </div>
  )
}

function NoMembership() {
  return (
    <div className="pt-16 text-center">
      <h2 className="text-xl">Almost there</h2>
      <p className="text-ink-soft text-sm mt-2 px-6 leading-relaxed">
        Your account isn't linked to a household yet. Ask whoever set up the app to add you as a member in Supabase, then sign back in.
      </p>
    </div>
  )
}
