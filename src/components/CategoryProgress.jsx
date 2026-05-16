import ProgressBar from './ui/ProgressBar.jsx'
import { money } from '../lib/format.js'

export default function CategoryProgress({ category, spent, emphasis = false }) {
  const limit = Number(category.monthly_limit) || 0
  const ratio = limit > 0 ? spent / limit : 0
  const remaining = Math.max(0, limit - spent)
  const over = spent > limit

  return (
    <div className={emphasis ? 'py-1' : ''}>
      <div className="flex items-baseline justify-between gap-3">
        <div className={emphasis ? 'text-[17px] font-medium' : 'text-[15px]'}>
          {category.label}
        </div>
        <div className="text-sm text-ink-soft tabular-nums">
          <span className="number text-ink">{money(spent)}</span>
          <span className="text-ink-soft"> / {money(limit)}</span>
        </div>
      </div>
      <div className="mt-2">
        <ProgressBar value={spent} max={limit} height={emphasis ? 'h-3' : 'h-2'} />
      </div>
      <div className="flex justify-between mt-1.5 text-xs text-ink-soft">
        <span>{Math.round(ratio * 100)}%</span>
        <span>{over ? `${money(spent - limit)} over` : `${money(remaining)} left`}</span>
      </div>
    </div>
  )
}
