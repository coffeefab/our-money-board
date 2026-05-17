import { useState, useEffect } from 'react'
import BottomSheet from './ui/BottomSheet.jsx'
import Button from './ui/Button.jsx'
import Input from './ui/Input.jsx'
import Select from './ui/Select.jsx'
import Toggle from './ui/Toggle.jsx'
import { todayISO } from '../lib/dates.js'

const CATEGORY_OPTIONS = [
  { value: 'housing',   label: 'Housing' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'transport', label: 'Transport' },
  { value: 'debt',      label: 'Debt' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'subscriptions', label: 'Subscriptions' },
  { value: 'misc',      label: 'Misc' }
]

const PAID_BY_OPTIONS = [
  { value: 'Fernando', label: 'Fernando' },
  { value: 'Erika', label: 'Erika' },
  { value: 'Both', label: 'Both' }
]

const PAID_FROM_OPTIONS = [
  { value: 'fernando_acct', label: 'Fernando account' },
  { value: 'erika_acct',    label: 'Erika account' },
  { value: 'shared_savings', label: 'Shared savings' }
]

const EMPTY = {
  name: '',
  amount: '',
  category: 'utilities',
  due_day: 1,
  autopay: false,
  recurring: true,
  default_paid_by: 'Fernando',
  default_paid_from: 'fernando_acct',
  due_date: todayISO()
}

export default function EditBillSheet({
  open,
  onClose,
  template,          // existing template to edit (null = create)
  defaultRecurring = true,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onCreateOneOff
}) {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const isEdit = !!template

  useEffect(() => {
    if (!open) return
    if (template) {
      setForm({
        name: template.name || '',
        amount: String(template.amount ?? ''),
        category: template.category || 'utilities',
        due_day: template.due_day || 1,
        autopay: !!template.autopay,
        recurring: true,
        default_paid_by: template.default_paid_by || 'Fernando',
        default_paid_from: template.default_paid_from || 'fernando_acct',
        due_date: todayISO()
      })
    } else {
      setForm({ ...EMPTY, recurring: defaultRecurring })
    }
  }, [open, template, defaultRecurring])

  const set = (k, v) => setForm(s => ({ ...s, [k]: v }))

  const save = async () => {
    if (!form.name.trim() || !parseFloat(form.amount)) return
    setBusy(true)
    try {
      if (isEdit) {
        await onUpdateTemplate({
          id: template.id,
          name: form.name.trim(),
          amount: parseFloat(form.amount),
          category: form.category,
          due_day: Number(form.due_day) || 1,
          autopay: form.autopay,
          default_paid_by: form.default_paid_by,
          default_paid_from: form.default_paid_from
        })
      } else if (form.recurring) {
        await onCreateTemplate({
          name: form.name.trim(),
          amount: parseFloat(form.amount),
          category: form.category,
          due_day: Number(form.due_day) || 1,
          autopay: form.autopay,
          default_paid_by: form.default_paid_by,
          default_paid_from: form.default_paid_from
        })
      } else {
        await onCreateOneOff({
          name: form.name.trim(),
          amount: parseFloat(form.amount),
          category: form.category,
          due_date: form.due_date
        })
      }
      onClose()
    } finally { setBusy(false) }
  }

  const remove = async () => {
    if (!template) return
    if (!confirm(`Delete "${template.name}"? Unpaid instances will be removed.`)) return
    setBusy(true)
    try {
      await onDeleteTemplate(template.id)
      onClose()
    } finally { setBusy(false) }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title={isEdit ? 'Edit recurring bill' : 'Add a bill'}>
      <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1 -mr-1">
        {!isEdit && (
          <div className="flex gap-2 bg-paper-soft border border-hairline rounded-2xl p-1">
            <button
              onClick={() => set('recurring', true)}
              className={`flex-1 h-10 rounded-xl text-sm font-medium transition-colors ${
                form.recurring ? 'bg-paper text-ink shadow-sm' : 'text-ink-soft'
              }`}
            >
              Recurring monthly
            </button>
            <button
              onClick={() => set('recurring', false)}
              className={`flex-1 h-10 rounded-xl text-sm font-medium transition-colors ${
                !form.recurring ? 'bg-paper text-ink shadow-sm' : 'text-ink-soft'
              }`}
            >
              One-off
            </button>
          </div>
        )}

        <Input
          label="Bill name"
          value={form.name}
          onChange={e => set('name', e.target.value)}
          placeholder="e.g. Electric"
          autoFocus
        />

        <Input
          label="Amount"
          type="number"
          inputMode="decimal"
          value={form.amount}
          onChange={e => set('amount', e.target.value)}
          placeholder="e.g. 140"
        />

        <Select
          label="Category"
          value={form.category}
          onChange={v => set('category', v)}
          options={CATEGORY_OPTIONS}
        />

        {form.recurring ? (
          <div className="flex flex-col gap-1.5">
            <label className="label-eyebrow">Due day of month</label>
            <input
              type="number"
              min="1"
              max="31"
              value={form.due_day}
              onChange={e => set('due_day', e.target.value)}
              className="h-12 px-4 rounded-2xl bg-paper border border-hairline text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
            <div className="text-xs text-ink-soft">If a month has fewer days, it shifts to the last day.</div>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label className="label-eyebrow">Due date</label>
            <input
              type="date"
              value={form.due_date}
              onChange={e => set('due_date', e.target.value)}
              className="h-12 px-4 rounded-2xl bg-paper border border-hairline text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </div>
        )}

        {form.recurring && (
          <>
            <div className="bg-paper-soft border border-hairline rounded-2xl px-4 py-3">
              <Toggle
                checked={form.autopay}
                onChange={v => set('autopay', v)}
                label="Autopay"
                hint="Marks as expected to clear automatically"
              />
            </div>

            <Select
              label="Paid by (default)"
              value={form.default_paid_by}
              onChange={v => set('default_paid_by', v)}
              options={PAID_BY_OPTIONS}
            />

            <Select
              label="From account (default)"
              value={form.default_paid_from}
              onChange={v => set('default_paid_from', v)}
              options={PAID_FROM_OPTIONS}
            />
          </>
        )}

        <div className="flex gap-2 pt-2">
          {isEdit && (
            <Button variant="danger" onClick={remove} disabled={busy}>
              Delete
            </Button>
          )}
          <Button
            onClick={save}
            disabled={busy || !form.name.trim() || !parseFloat(form.amount)}
            className="flex-1"
          >
            {busy ? 'Saving…' : isEdit ? 'Save changes' : form.recurring ? 'Add recurring bill' : 'Add one-off bill'}
          </Button>
        </div>
      </div>
    </BottomSheet>
  )
}
