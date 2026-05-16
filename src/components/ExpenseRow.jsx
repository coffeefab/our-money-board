import { money } from '../lib/format.js'
import { formatRelative } from '../lib/dates.js'
import { CATEGORY_LABELS } from '../lib/parseQuickAdd.js'

export default function ExpenseRow({ expense, onDelete }) {
  const label = expense.note || CATEGORY_LABELS[expense.category] || expense.category
  return (
    <div className="flex items-center gap-3 py-3 hairline-b last:border-b-0">
      <div className="flex-1 min-w-0">
        <div className="text-[15px] text-ink truncate">{label}</div>
        <div className="text-xs text-ink-soft mt-0.5 flex items-center gap-1.5">
          <span>{CATEGORY_LABELS[expense.category] || expense.category}</span>
          <span className="text-ink-faint">·</span>
          <span>{formatRelative(expense.occurred_at)}</span>
          {expense.entered_by_member?.display_name && (
            <>
              <span className="text-ink-faint">·</span>
              <span>{expense.entered_by_member.display_name}</span>
            </>
          )}
        </div>
      </div>
      <div className="number text-base text-ink shrink-0">{money(expense.amount)}</div>
      {onDelete && (
        <button
          onClick={() => onDelete(expense.id)}
          className="text-ink-faint hover:text-accent-deep text-lg h-7 w-7 flex items-center justify-center"
          aria-label="Delete"
        >
          ×
        </button>
      )}
    </div>
  )
}
