import { Link } from 'react-router-dom'
import Card from '../components/ui/Card.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import AlertCard from '../components/AlertCard.jsx'
import SafeToSpendCard from '../components/SafeToSpendCard.jsx'
import CategoryProgress from '../components/CategoryProgress.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useBills } from '../hooks/useBills.js'
import { useExpenses } from '../hooks/useExpenses.js'
import { useCategories } from '../hooks/useCategories.js'
import { useSavings } from '../hooks/useSavings.js'
import { useAlerts } from '../hooks/useAlerts.js'
import { money } from '../lib/format.js'
import { formatRelative } from '../lib/dates.js'

export default function Snapshot() {
  const { householdId, household, loading: hhLoading } = useHousehold()
  const { bills } = useBills(householdId)
  const { byCategory } = useExpenses(householdId)
  const { categories } = useCategories(householdId)
  const { snapshot, goals } = useSavings(householdId)
  const { alerts, dismiss } = useAlerts(householdId)

  if (hhLoading) return <Loading />
  if (!householdId) return <NoMembership />

  const billsTotal = bills.reduce((s, b) => s + Number(b.amount), 0)
  const billsPaid = bills.filter(b => b.paid).reduce((s, b) => s + Number(b.amount), 0)
  const billsCount = bills.length
  const billsPaidCount = bills.filter(b => b.paid).length

  const flexLimit = categories.reduce((s, c) => s + Number(c.monthly_limit || 0), 0)
  const flexSpentMTD = Object.values(byCategory).reduce((s, n) => s + n, 0)

  const eatingOutCat = categories.find(c => c.key === 'eating_out')
  const groceriesCat = categories.find(c => c.key === 'groceries')
  const otherCats = categories.filter(c => !['eating_out', 'groceries'].includes(c.key))

  const savingsTotal = snapshot ? Number(snapshot.total_balance) : goals.reduce((s, g) => s + Number(g.current), 0)
  const incomeTotal = (household?.income?.rental || 0) + (household?.income?.erika || 0)

  return (
    <div className="space-y-4 pt-2">
      <SafeToSpendCard flexLimit={flexLimit} flexSpentMTD={flexSpentMTD} />

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.slice(0, 4).map(a => (
            <AlertCard key={a.key} alert={a} onDismiss={dismiss.mutate} />
          ))}
        </div>
      )}

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="label-eyebrow">This month</div>
            <h2 className="text-xl mt-1">Bills</h2>
          </div>
          <Link to="/bills" className="text-sm text-accent">View →</Link>
        </div>
        <div className="mt-4 flex items-baseline gap-2">
          <div className="number text-2xl text-ink">{billsPaidCount} <span className="text-ink-soft text-lg">of {billsCount} paid</span></div>
        </div>
        <div className="mt-3">
          <ProgressBar value={billsPaid} max={billsTotal} tone="sage" />
        </div>
        <div className="flex justify-between text-xs text-ink-soft mt-2 tabular-nums">
          <span>{money(billsPaid)} paid</span>
          <span>{money(billsTotal - billsPaid)} remaining</span>
        </div>
      </Card>

      {eatingOutCat && (
        <Card tone="soft">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="label-eyebrow">Behavior goal</div>
              <h2 className="text-xl mt-1">Eating out</h2>
            </div>
            <Link to="/spending" className="text-sm text-accent">Log →</Link>
          </div>
          <CategoryProgress
            category={eatingOutCat}
            spent={byCategory.eating_out || 0}
            emphasis
          />
        </Card>
      )}

      <Card>
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-lg">Spending</h3>
          <Link to="/spending" className="text-sm text-accent">All →</Link>
        </div>
        <div className="space-y-4">
          {groceriesCat && (
            <CategoryProgress category={groceriesCat} spent={byCategory.groceries || 0} />
          )}
          {otherCats.map(c => (
            <CategoryProgress key={c.id} category={c} spent={byCategory[c.key] || 0} />
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="label-eyebrow">Total savings</div>
            <div className="number text-3xl mt-1">{money(savingsTotal)}</div>
            {snapshot && (
              <div className="text-xs text-ink-soft mt-1">
                Updated {formatRelative(snapshot.recorded_at)}
              </div>
            )}
          </div>
          <Link
            to="/savings"
            className="self-start text-sm text-accent"
          >
            Update →
          </Link>
        </div>
      </Card>

      <Card tone="deep">
        <div className="label-eyebrow">Income this month</div>
        <div className="number text-2xl mt-1">{money(incomeTotal)}</div>
        <div className="text-xs text-ink-soft mt-2 space-y-0.5">
          <div className="flex justify-between"><span>Rental business</span><span className="tabular-nums">{money(household?.income?.rental || 0)}</span></div>
          <div className="flex justify-between"><span>Erika · day job</span><span className="tabular-nums">{money(household?.income?.erika || 0)}</span></div>
        </div>
      </Card>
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
