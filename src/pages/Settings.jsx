import { useState, useEffect } from 'react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import EditBillSheet from '../components/EditBillSheet.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useCategories } from '../hooks/useCategories.js'
import { useAuth } from '../hooks/useAuth.js'
import { useBills } from '../hooks/useBills.js'
import { useBillTemplates } from '../hooks/useBillTemplates.js'
import { supabase } from '../lib/supabase.js'
import { money, ordinal } from '../lib/format.js'
import { useQueryClient } from '@tanstack/react-query'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export default function Settings() {
  const qc = useQueryClient()
  const { householdId, household } = useHousehold()
  const { categories, updateLimit } = useCategories(householdId)
  const { createTemplate, updateTemplate, deleteTemplate } = useBills(householdId)
  const { data: templates = [] } = useBillTemplates(householdId)
  const { signOut } = useAuth()

  const [householdName, setHouseholdName] = useState('')
  const [rentalIncome, setRentalIncome] = useState('')
  const [erikaIncome, setErikaIncome] = useState('')
  const [limits, setLimits] = useState({})
  const [savingIncome, setSavingIncome] = useState(false)
  const [savedFlash, setSavedFlash] = useState(null)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [addingTemplate, setAddingTemplate] = useState(false)

  useEffect(() => {
    if (household) {
      setHouseholdName(household.name || '')
      setRentalIncome(String(household.income?.rental ?? ''))
      setErikaIncome(String(household.income?.erika ?? ''))
    }
  }, [household])

  useEffect(() => {
    setLimits(Object.fromEntries(categories.map(c => [c.id, String(c.monthly_limit)])))
  }, [categories])

  const saveIncome = async () => {
    setSavingIncome(true)
    try {
      const income = {
        rental: parseFloat(rentalIncome) || 0,
        erika: parseFloat(erikaIncome) || 0
      }
      if (IS_DEMO) {
        demoStore.updateHousehold({ name: householdName, income })
      } else {
        const { error } = await supabase
          .from('households')
          .update({ name: householdName, income })
          .eq('id', householdId)
        if (error) throw error
      }
      qc.invalidateQueries({ queryKey: ['household'] })
      setSavedFlash('income')
      setTimeout(() => setSavedFlash(null), 1500)
    } finally { setSavingIncome(false) }
  }

  const saveLimit = async (id, value) => {
    const v = parseFloat(value) || 0
    await updateLimit.mutateAsync({ id, monthly_limit: v })
    setSavedFlash(id)
    setTimeout(() => setSavedFlash(p => (p === id ? null : p)), 1500)
  }

  return (
    <div className="space-y-4 pt-2 pb-8">
      <div>
        <div className="label-eyebrow">Settings</div>
        <h2 className="text-2xl mt-1">Tune your board</h2>
      </div>

      <Card>
        <h3 className="text-lg mb-3">Household</h3>
        <div className="space-y-3">
          <Input
            label="Household name"
            value={householdName}
            onChange={e => setHouseholdName(e.target.value)}
          />
          <Input
            label="Rental business income (monthly)"
            type="number"
            inputMode="decimal"
            value={rentalIncome}
            onChange={e => setRentalIncome(e.target.value)}
          />
          <Input
            label="Erika income (monthly)"
            type="number"
            inputMode="decimal"
            value={erikaIncome}
            onChange={e => setErikaIncome(e.target.value)}
          />
          <div className="flex items-center gap-3">
            <Button onClick={saveIncome} disabled={savingIncome}>
              {savingIncome ? 'Saving…' : 'Save household'}
            </Button>
            {savedFlash === 'income' && <span className="text-sm text-sage">Saved.</span>}
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg mb-3">Monthly category limits</h3>
        <div className="space-y-3">
          {categories.map(c => (
            <div key={c.id} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="text-[15px]">{c.label}</div>
                <div className="text-xs text-ink-soft">current: {money(c.monthly_limit)}</div>
              </div>
              <input
                type="number"
                inputMode="decimal"
                value={limits[c.id] || ''}
                onChange={e => setLimits(s => ({ ...s, [c.id]: e.target.value }))}
                onBlur={e => {
                  if (parseFloat(e.target.value) !== Number(c.monthly_limit)) {
                    saveLimit(c.id, e.target.value)
                  }
                }}
                className="w-24 h-10 px-3 rounded-xl bg-paper-soft border border-hairline text-ink focus:outline-none focus:border-accent text-right tabular-nums"
              />
              {savedFlash === c.id && <span className="text-xs text-sage">✓</span>}
            </div>
          ))}
        </div>
        <div className="text-xs text-ink-soft mt-3">Limits save when you tab away.</div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg">Recurring bills</h3>
          <Button size="sm" variant="secondary" onClick={() => setAddingTemplate(true)}>
            + Add
          </Button>
        </div>
        {templates.length === 0 ? (
          <div className="text-sm text-ink-soft py-2">
            No recurring bills yet. Add one and it'll show up every month automatically.
          </div>
        ) : (
          <div className="divide-y divide-hairline -mx-1">
            {templates
              .slice()
              .sort((a, b) => a.due_day - b.due_day)
              .map(t => (
                <button
                  key={t.id}
                  onClick={() => setEditingTemplate(t)}
                  className="w-full text-left px-1 py-3 flex items-center gap-3 hover:bg-paper-soft rounded-lg transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] text-ink truncate">{t.name}</div>
                    <div className="text-xs text-ink-soft mt-0.5">
                      Due {ordinal(t.due_day)}
                      {t.autopay && ' · autopay'}
                      {t.default_paid_by && ` · ${t.default_paid_by}`}
                    </div>
                  </div>
                  <div className="number text-base text-ink shrink-0">{money(t.amount)}</div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ink-faint">
                    <polyline points="9 6 15 12 9 18" />
                  </svg>
                </button>
              ))}
          </div>
        )}
      </Card>

      <Card tone="soft">
        <h3 className="text-lg mb-2">Sign out</h3>
        <p className="text-sm text-ink-soft mb-3">
          You'll need to sign back in next time.
        </p>
        <Button variant="danger" onClick={() => signOut()}>
          Sign out
        </Button>
      </Card>

      <EditBillSheet
        open={addingTemplate}
        onClose={() => setAddingTemplate(false)}
        template={null}
        defaultRecurring={true}
        onCreateTemplate={p => createTemplate.mutateAsync(p)}
        onCreateOneOff={() => Promise.resolve()}
      />

      <EditBillSheet
        open={!!editingTemplate}
        onClose={() => setEditingTemplate(null)}
        template={editingTemplate}
        onUpdateTemplate={p => updateTemplate.mutateAsync(p)}
        onDeleteTemplate={id => deleteTemplate.mutateAsync(id)}
      />
    </div>
  )
}
