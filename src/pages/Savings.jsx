import { useState } from 'react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import SavingsGoalCard from '../components/SavingsGoalCard.jsx'
import UpdateBalanceSheet from '../components/UpdateBalanceSheet.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useSavings } from '../hooks/useSavings.js'
import { money } from '../lib/format.js'
import { formatRelative } from '../lib/dates.js'

export default function Savings() {
  const { householdId, member } = useHousehold()
  const { goals, snapshot, recordSnapshot } = useSavings(householdId)
  const [sheetOpen, setSheetOpen] = useState(false)

  const total = snapshot ? Number(snapshot.total_balance) : goals.reduce((s, g) => s + Number(g.current), 0)

  return (
    <div className="space-y-4 pt-2">
      <Card>
        <div className="label-eyebrow">Total savings</div>
        <div className="number text-4xl mt-2">{money(total)}</div>
        <div className="text-xs text-ink-soft mt-2">
          {snapshot ? (
            <>Updated {formatRelative(snapshot.recorded_at)}{snapshot.note ? ` · ${snapshot.note}` : ''}</>
          ) : (
            'No balance recorded yet'
          )}
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={() => setSheetOpen(true)}
          className="mt-4"
        >
          Update balance
        </Button>
      </Card>

      <div>
        <div className="label-eyebrow px-1">Goals</div>
        <div className="space-y-3 mt-2">
          {goals.map(g => (
            <SavingsGoalCard key={g.id} goal={g} />
          ))}
        </div>
      </div>

      <UpdateBalanceSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        currentBalance={snapshot ? Number(snapshot.total_balance) : null}
        onSave={async ({ total_balance, note }) => {
          await recordSnapshot.mutateAsync({ total_balance, note, recorded_by: member?.id })
        }}
      />
    </div>
  )
}
