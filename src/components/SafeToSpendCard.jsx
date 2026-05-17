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

  return (
    <button
      onClick={() => setOpen(!open)}
      className="w-full text-left bg-accent text-paper rounded-2xl px-5 py-4 transition-all active:scale-[0.99]"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.14em] text-paper/70 font-semibold">
            Safe to spend / week
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <div className="number text-[34px] leading-none text-paper">{money(safe)}</div>
            <div className="text-paper/70 text-xs">
              {weeksLeft === 1 ? 'rest of month' : `× ${weeksLeft} wks left`}
            </div>
          </div>
        </div>
        <svg
          width="16" height="16" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round"
          className={`text-paper/60 transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      {open && (
        <div className="mt-3 pt-3 border-t border-paper/20 text-xs text-paper/90 space-y-1">
          <div className="flex justify-between"><span>Flex budget total</span><span className="tabular-nums">{money(flexLimit)}</span></div>
          <div className="flex justify-between"><span>Spent so far</span><span className="tabular-nums">{money(flexSpentMTD)}</span></div>
          <div className="flex justify-between font-medium"><span>Remaining ÷ {weeksLeft}</span><span className="tabular-nums">{money(safe)}/wk</span></div>
        </div>
      )}
    </button>
  )
}
