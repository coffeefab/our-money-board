import { useState } from 'react'
import BottomSheet from './ui/BottomSheet.jsx'
import Button from './ui/Button.jsx'
import Input from './ui/Input.jsx'

export default function UpdateBalanceSheet({ open, onClose, currentBalance, onSave }) {
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    const v = parseFloat(amount)
    if (!isFinite(v) || v < 0) return
    setBusy(true)
    try {
      await onSave({ total_balance: v, note: note || null })
      setAmount('')
      setNote('')
      onClose()
    } finally { setBusy(false) }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Update savings balance">
      <div className="space-y-4">
        {currentBalance != null && (
          <div className="text-sm text-ink-soft">
            Last recorded: <span className="number text-ink">${currentBalance.toLocaleString()}</span>
          </div>
        )}
        <Input
          label="New total balance"
          type="number"
          inputMode="decimal"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="e.g. 14250"
          autoFocus
        />
        <Input
          label="Note (optional)"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder='e.g. "after big grocery week"'
        />
        <Button onClick={submit} disabled={busy || !parseFloat(amount)} className="w-full">
          {busy ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </BottomSheet>
  )
}
