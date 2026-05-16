import { useState } from 'react'
import { money } from '../lib/format.js'
import { weeksRemainingInMonth } from '../lib/dates.js'

export default function SafeToSpendCard({
  flexLimit,
  flexSpentMTD,
  weeksLeft = weeksRemainingInMonth()
}) {
  const [open, setOpen] = useState(false)
  const flexRemaining = Math.max(0, flexLimit - flexSpentMTD)
  const safe = Math.max(0, flexRemaining / Math.max(1, weeksLeft))
  const wk = weeksLeft

  return (
    <button
      onClick={() => setOpen(!open)}
      className="w-full text-left bg-accent text-paper rounded-2xl p-6 transition-all active:scale-[0.99]"
    >
      <div className="text-[11px] uppercase tracking-[0.14em] text-paper/70 font-semibold">Safe to spend</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="number text-[44px] leading-none text-paper">{money(safe)}</div>
        <div className="text-paper/80 text-sm">/ week</div>
      </div>
      <div className="text-paper/80 text-sm mt-2">
        {wk === 1 ? 'For the rest of the month' : `Across ${wk} weeks left`}
      </div>

      {open && (
        <div className="mt-4 pt-4 border-t border-paper/20 text-sm text-paper/90 space-y-1.5">
          <div className="flex justify-between"><span>Flex budget total</span><span className="tabular-nums">{money(flexLimit)}</span></div>
          <div className="flex justify-between"><span>Spent so far this month</span><span className="tabular-nums">{money(flexSpentMTD)}</span></div>
          <div className="flex justify-between font-medium"><span>Remaining</span><span className="tabular-nums">{money(flexRemaining)}</span></div>
          <div className="flex justify-between text-paper/70 text-xs pt-1"><span>÷ weeks left</span><span>{wk}</span></div>
        </div>
      )}
      <div className="text-paper/50 text-[11px] mt-2">{open ? 'Tap to collapse' : 'Tap to see the math'}</div>
    </button>
  )
}
