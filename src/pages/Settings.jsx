import { useState, useEffect } from 'react'
import Card from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import { useHousehold } from '../hooks/useHousehold.js'
import { useCategories } from '../hooks/useCategories.js'
import { useAuth } from '../hooks/useAuth.js'
import { supabase } from '../lib/supabase.js'
import { money } from '../lib/format.js'
import { useQueryClient } from '@tanstack/react-query'

export default function Settings() {
  const qc = useQueryClient()
  const { householdId, household } = useHousehold()
  const { categories, updateLimit } = useCategories(householdId)
  const { signOut } = useAuth()

  const [householdName, setHouseholdName] = useState('')
  const [rentalIncome, setRentalIncome] = useState('')
  const [erikaIncome, setErikaIncome] = useState('')
  const [limits, setLimits] = useState({})
  const [savingIncome, setSavingIncome] = useState(false)
  const [savedFlash, setSavedFlash] = useState(null)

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
      const { error } = await supabase
        .from('households')
        .update({
          name: householdName,
          income: {
            rental: parseFloat(rentalIncome) || 0,
            erika: parseFloat(erikaIncome) || 0
          }
        })
        .eq('id', householdId)
      if (error) throw error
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

      <Card tone="soft">
        <h3 className="text-lg mb-2">Sign out</h3>
        <p className="text-sm text-ink-soft mb-3">
          You'll need to sign back in next time.
        </p>
        <Button variant="danger" onClick={() => signOut()}>
          Sign out
        </Button>
      </Card>
    </div>
  )
}
