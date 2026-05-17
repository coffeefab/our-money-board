import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { monthBounds } from '../lib/dates.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useExpenses(householdId, opts = {}) {
  const qc = useQueryClient()
  const { start, end } = monthBounds(opts.date || new Date())

  const query = useQuery({
    queryKey: ['expenses', householdId, start.toISOString(), end.toISOString()],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getExpenses({ start, end })

      const { data, error } = await supabase
        .from('expenses')
        .select('*, entered_by_member:members!expenses_entered_by_fkey ( display_name )')
        .eq('household_id', householdId)
        .gte('occurred_at', start.toISOString())
        .lte('occurred_at', end.toISOString())
        .order('occurred_at', { ascending: false })
      if (error) throw error
      return data || []
    }
  })

  const expenses = query.data || []
  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + Number(e.amount)
    return acc
  }, {})

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['expenses', householdId] })
    qc.invalidateQueries({ queryKey: ['alerts'] })
  }

  const addExpense = useMutation({
    mutationFn: async ({ amount, category, note, occurred_at, entered_by }) => {
      if (IS_DEMO) {
        return demoStore.addExpense({ amount, category, note, occurred_at, entered_by })
      }
      const { data, error } = await supabase
        .from('expenses')
        .insert({
          household_id: householdId,
          amount,
          category,
          note: note || null,
          occurred_at: occurred_at || new Date().toISOString(),
          entered_by: entered_by || null
        })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: invalidate
  })

  const deleteExpense = useMutation({
    mutationFn: async id => {
      if (IS_DEMO) {
        demoStore.deleteExpense(id)
        return
      }
      const { error } = await supabase.from('expenses').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate
  })

  return { expenses, byCategory, loading: query.isLoading, addExpense, deleteExpense }
}
