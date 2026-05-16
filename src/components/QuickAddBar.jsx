import { useState } from 'react'
import { parseQuickAdd, CATEGORY_LABELS } from '../lib/parseQuickAdd.js'
import { money } from '../lib/format.js'

const CHIPS = [
  { key: 'coffee', emoji: '☕', label: 'Coffee', category: 'coffee' },
  { key: 'breakfast', emoji: '🥞', label: 'Breakfast', category: 'eating_out' },
  { key: 'lunch', emoji: '🥗', label: 'Lunch', category: 'eating_out' },
  { key: 'dinner', emoji: '🍝', label: 'Dinner', category: 'eating_out' },
  { key: 'date_night', emoji: '🍷', label: 'Date night', category: 'eating_out' },
  { key: 'family', emoji: '👨‍👩‍👧', label: 'Family', category: 'eating_out' }
]

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS)

export default function QuickAddBar({ onAdd }) {
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [chipMode, setChipMode] = useState(null) // { category, label }
  const [chipAmount, setChipAmount] = useState('')
  const [chipNote, setChipNote] = useState('')

  const onTextChange = v => {
    setText(v)
    setParsed(parseQuickAdd(v))
  }

  const saveParsed = async (overrideCategory) => {
    if (!parsed) return
    await onAdd({
      amount: parsed.amount,
      category: overrideCategory || parsed.category,
      note: parsed.note
    })
    setText('')
    setParsed(null)
  }

  const openChip = chip => {
    setChipMode(chip)
    setChipAmount('')
    setChipNote(chip.label)
  }

  const saveChip = async () => {
    const amount = parseFloat(chipAmount)
    if (!amount || !chipMode) return
    await onAdd({
      amount,
      category: chipMode.category,
      note: chipNote || chipMode.label
    })
    setChipMode(null)
    setChipAmount('')
    setChipNote('')
  }

  return (
    <div className="fixed left-0 right-0 bottom-[68px] z-30 px-4 pointer-events-none safe-area-bottom" style={{ paddingBottom: '8px' }}>
      <div className="max-w-md mx-auto pointer-events-auto">
        {/* Chip-mode form */}
        {chipMode && (
          <div className="bg-paper border border-hairline rounded-2xl p-3 shadow-sheet mb-2 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-medium">{chipMode.emoji} {chipMode.label}</div>
              <button onClick={() => setChipMode(null)} className="text-ink-faint text-xl px-2">×</button>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                inputMode="decimal"
                value={chipAmount}
                onChange={e => setChipAmount(e.target.value)}
                placeholder="$ amount"
                autoFocus
                className="flex-1 h-11 px-3 rounded-xl bg-paper-soft border border-hairline focus:outline-none focus:border-accent"
              />
              <input
                type="text"
                value={chipNote}
                onChange={e => setChipNote(e.target.value)}
                placeholder="Note (optional)"
                className="flex-1 h-11 px-3 rounded-xl bg-paper-soft border border-hairline focus:outline-none focus:border-accent text-sm"
              />
              <button
                onClick={saveChip}
                disabled={!parseFloat(chipAmount)}
                className="h-11 px-4 rounded-xl bg-accent text-paper font-medium disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Parsed preview row */}
        {parsed && !chipMode && (
          <div className="bg-paper border border-hairline rounded-2xl p-3 shadow-sheet mb-2 space-y-2">
            <div className="flex items-baseline justify-between">
              <div className="text-sm text-ink-soft">Save as</div>
              <div className="number text-xl">{money(parsed.amount)}</div>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
              {CATEGORY_KEYS.map(k => (
                <button
                  key={k}
                  onClick={() => saveParsed(k)}
                  className={`shrink-0 px-3 h-8 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    parsed.category === k
                      ? 'bg-accent text-paper'
                      : 'bg-paper-soft border border-hairline text-ink-soft hover:bg-paper-deep'
                  }`}
                >
                  {CATEGORY_LABELS[k]}
                </button>
              ))}
            </div>
            {parsed.note && <div className="text-xs text-ink-soft px-1">Note: "{parsed.note}"</div>}
          </div>
        )}

        {/* Input + chip row */}
        <div className="bg-paper border border-hairline rounded-2xl p-2 shadow-sheet">
          <input
            type="text"
            value={text}
            onChange={e => onTextChange(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && parsed) saveParsed() }}
            placeholder='Type "Tacos $38" or pick a chip'
            className="w-full h-11 px-3 bg-transparent focus:outline-none text-[15px] placeholder:text-ink-faint"
          />
          <div className="flex gap-1.5 overflow-x-auto pt-1 pb-0.5 -mx-0.5 px-0.5">
            {CHIPS.map(c => (
              <button
                key={c.key}
                onClick={() => openChip(c)}
                className="shrink-0 h-9 px-3 rounded-full bg-paper-soft border border-hairline text-sm font-medium text-ink-soft hover:bg-paper-deep flex items-center gap-1.5"
              >
                <span>{c.emoji}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
