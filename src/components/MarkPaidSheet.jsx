import { useState, useEffect } from 'react'
import BottomSheet from './ui/BottomSheet.jsx'
import Button from './ui/Button.jsx'
import Select from './ui/Select.jsx'
import { money } from '../lib/format.js'
import { todayISO } from '../lib/dates.js'

export default function MarkPaidSheet({ bill, open, onClose, onMarkPaid, onMarkUnpaid }) {
  const [paidBy, setPaidBy] = useState('Fernando')
  const [paidFrom, setPaidFrom] = useState('fernando_acct')
  const [paidDate, setPaidDate] = useState(todayISO())
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (bill && open) {
      setPaidBy(bill.paid_by || bill.default_paid_by || 'Fernando')
      setPaidFrom(bill.paid_from || bill.default_paid_from || 'fernando_acct')
      setPaidDate(bill.paid_at ? bill.paid_at.slice(0, 10) : todayISO())
    }
  }, [bill, open])

  if (!bill) return null

  const submit = async () => {
    setBusy(true)
    try {
      await onMarkPaid({
        id: bill.id,
        paid_by: paidBy,
        paid_from: paidFrom,
        paid_at: new Date(paidDate + 'T12:00:00').toISOString()
      })
      onClose()
    } finally { setBusy(false) }
  }

  const undo = async () => {
    setBusy(true)
    try {
      await onMarkUnpaid(bill.id)
      onClose()
    } finally { setBusy(false) }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={bill.paid ? 'Edit payment' : 'Mark paid'}>
      <div className="space-y-4">
        <div className="bg-paper-soft rounded-2xl px-4 py-3 flex justify-between items-baseline border border-hairline">
          <div>
            <div className="text-[15px] font-medium">{bill.name}</div>
            <div className="text-xs text-ink-soft mt-0.5">{bill.category}</div>
          </div>
          <div className="number text-xl">{money(bill.amount)}</div>
        </div>

        <Select
          label="Paid by"
          value={paidBy}
          onChange={setPaidBy}
          options={[
            { value: 'Fernando', label: 'Fernando' },
            { value: 'Erika', label: 'Erika' },
            { value: 'Both', label: 'Both' }
          ]}
        />

        <Select
          label="From which account"
          value={paidFrom}
          onChange={setPaidFrom}
          options={[
            { value: 'fernando_acct', label: 'Fernando account' },
            { value: 'erika_acct', label: 'Erika account' },
            { value: 'shared_savings', label: 'Shared savings' }
          ]}
        />

        <div className="flex flex-col gap-1.5">
          <label className="label-eyebrow">Date paid</label>
          <input
            type="date"
            value={paidDate}
            onChange={e => setPaidDate(e.target.value)}
            className="h-12 px-4 rounded-2xl bg-paper border border-hairline text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
        </div>

        <div className="flex gap-2 pt-2">
          {bill.paid && (
            <Button variant="secondary" onClick={undo} disabled={busy} className="flex-1">
              Unmark
            </Button>
          )}
          <Button onClick={submit} disabled={busy} className="flex-1">
            {busy ? 'Saving…' : bill.paid ? 'Save changes' : 'Mark paid'}
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}
