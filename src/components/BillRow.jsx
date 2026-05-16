import { money } from '../lib/format.js'
import { formatDueDate, daysUntil } from '../lib/dates.js'

export default function BillRow({ bill, onTap }) {
  const dueDiff = daysUntil(bill.due_date)
  const overdue = !bill.paid && dueDiff < 0
  const dueSoon = !bill.paid && dueDiff >= 0 && dueDiff <= 3

  return (
    <button
      onClick={() => onTap(bill)}
      className="w-full text-left px-4 py-3.5 bg-paper hover:bg-paper-soft border border-hairline rounded-2xl flex items-center gap-3 transition-colors"
    >
      <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${
        bill.paid ? 'bg-sage text-paper' :
        overdue ? 'bg-accent-deep text-paper' :
        dueSoon ? 'bg-clay text-paper' :
        'bg-paper-deep border border-hairline'
      }`}>
        {bill.paid && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5 9-11" />
          </svg>
        )}
        {!bill.paid && overdue && <span className="text-xs">!</span>}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-medium text-ink truncate">{bill.name}</div>
        <div className="text-xs text-ink-soft mt-0.5 flex items-center gap-1.5">
          <span>{bill.paid ? 'Paid' : overdue ? 'Past due' : formatDueDate(bill.due_date)}</span>
          {bill.autopay && !bill.paid && (
            <span className="text-[10px] uppercase tracking-wider bg-paper-deep px-1.5 py-0.5 rounded text-ink-soft">Auto</span>
          )}
          {bill.paid_by && (
            <span className="text-[10px] uppercase tracking-wider bg-paper-deep px-1.5 py-0.5 rounded text-ink-soft">{bill.paid_by}</span>
          )}
        </div>
      </div>
      <div className="number text-base text-ink shrink-0">{money(bill.amount)}</div>
    </button>
  )
}
