import Card from '../components/ui/Card.jsx'
import CategoryProgress from '../components/CategoryProgress.jsx'
import ExpenseRow from '../components/ExpenseRow.jsx'
import QuickAddBar from '../components/QuickAddBar.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useExpenses } from '../hooks/useExpenses.js'
import { useCategories } from '../hooks/useCategories.js'

export default function Spending() {
  const { householdId, member } = useHousehold()
  const { expenses, byCategory, addExpense, deleteExpense } = useExpenses(householdId)
  const { categories } = useCategories(householdId)

  const eatingOut = categories.find(c => c.key === 'eating_out')
  const others = categories.filter(c => c.key !== 'eating_out')

  const handleAdd = async ({ amount, category, note }) => {
    await addExpense.mutateAsync({
      amount,
      category,
      note,
      entered_by: member?.id
    })
  }

  return (
    <>
      <div className="space-y-4 pt-2 pb-44">
        <div>
          <div className="label-eyebrow">This month</div>
          <h2 className="text-2xl mt-1">Spending</h2>
        </div>

        {eatingOut && (
          <Card tone="soft">
            <CategoryProgress
              category={eatingOut}
              spent={byCategory.eating_out || 0}
              emphasis
            />
          </Card>
        )}

        <Card>
          <h3 className="text-lg mb-4">Other categories</h3>
          <div className="space-y-4">
            {others.map(c => (
              <CategoryProgress key={c.id} category={c} spent={byCategory[c.key] || 0} />
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg mb-2">Recent</h3>
          {expenses.length === 0 ? (
            <div className="py-4 text-center text-ink-soft text-sm">No expenses yet this month.</div>
          ) : (
            <div>
              {expenses.slice(0, 30).map(e => (
                <ExpenseRow key={e.id} expense={e} onDelete={id => deleteExpense.mutate(id)} />
              ))}
            </div>
          )}
        </Card>
      </div>

      <QuickAddBar onAdd={handleAdd} />
    </>
  )
}
