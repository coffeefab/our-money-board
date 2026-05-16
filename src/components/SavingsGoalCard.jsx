import ProgressBar from './ui/ProgressBar.jsx'
import { money } from '../lib/format.js'

export default function SavingsGoalCard({ goal, onTap }) {
  const ratio = goal.target > 0 ? Math.min(1, goal.current / goal.target) : 0
  return (
    <button
      onClick={() => onTap?.(goal)}
      className="w-full text-left bg-paper border border-hairline rounded-2xl p-5 hover:bg-paper-soft transition-colors"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[17px] font-medium text-ink">{goal.name}</h3>
        <span className="text-xs text-ink-soft">{Math.round(ratio * 100)}%</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="number text-xl text-ink">{money(goal.current)}</span>
        <span className="text-ink-soft text-sm">of {money(goal.target)}</span>
      </div>
      <div className="mt-3">
        <ProgressBar value={goal.current} max={goal.target} tone="sage" />
      </div>
      {goal.monthly_contribution > 0 && (
        <div className="text-xs text-ink-soft mt-2">
          +{money(goal.monthly_contribution)} per month
        </div>
      )}
    </button>
  )
}
