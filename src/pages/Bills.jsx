import { useState, useMemo } from 'react'
import Card from '../components/ui/Card.jsx'
import BillRow from '../components/BillRow.jsx'
import MarkPaidSheet from '../components/MarkPaidSheet.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useBills } from '../hooks/useBills.js'
import { money } from '../lib/format.js'
import { daysUntil, monthKey } from '../lib/dates.js'
import { format } from 'date-fns'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'paid', label: 'Paid' }
]

export default function Bills() {
  const { householdId } = useHousehold()
  const { bills, markPaid, markUnpaid } = useBills(householdId)
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    return bills.filter(b => {
      const diff = daysUntil(b.due_date)
      if (filter === 'upcoming') return !b.paid && diff >= 0
      if (filter === 'overdue') return !b.paid && diff < 0
      if (filter === 'paid') return b.paid
      return true
    })
  }, [bills, filter])

  const total = bills.reduce((s, b) => s + Number(b.amount), 0)
  const paid = bills.filter(b => b.paid).reduce((s, b) => s + Number(b.amount), 0)
  const monthLabel = format(new Date(`${monthKey()}-01`), 'MMMM yyyy')

  return (
    <div className="space-y-4 pt-2">
      <Card>
        <div className="label-eyebrow">{monthLabel}</div>
        <h2 className="text-2xl mt-1">Bills</h2>
        <div className="mt-4 flex items-baseline gap-3">
          <div className="number text-3xl">{money(paid)}</div>
          <div className="text-ink-soft text-sm">of {money(total)} paid</div>
        </div>
      </Card>

      <div className="flex gap-2 overflow-x-auto -mx-5 px-5 pb-1">
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 px-4 h-9 rounded-full text-sm font-medium transition-colors ${
              filter === f.key
                ? 'bg-ink text-paper'
                : 'bg-paper border border-hairline text-ink-soft hover:bg-paper-soft'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-ink-soft text-sm">
            No bills in this view.
          </div>
        ) : (
          filtered.map(b => <BillRow key={b.id} bill={b} onTap={setSelected} />)
        )}
      </div>

      <MarkPaidSheet
        bill={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        onMarkPaid={p => markPaid.mutateAsync(p)}
        onMarkUnpaid={id => markUnpaid.mutateAsync(id)}
      />
    </div>
  )
}
