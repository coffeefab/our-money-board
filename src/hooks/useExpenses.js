import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { monthBounds } from '../lib/dates.js'

export function useExpenses(householdId, opts = {}) {
  const qc = useQueryClient()
  const { start, end } = monthBounds(opts.date || new Date())

  const query = useQuery({
    queryKey: ['expenses', householdId, start.toISOString(), end.toISOString()],
    enabled: !!householdId,
    queryFn: async () => {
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

  const addExpense = useMutation({
    mutationFn: async ({ amount, category, note, occurred_at, entered_by }) => {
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
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', householdId] })
      qc.invalidateQueries({ queryKey: ['alerts'] })
    }
  })

  const deleteExpense = useMutation({
    mutationFn: async id => {
      const { error } = await supabase.from('expenses').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', householdId] })
    }
  })

  return { expenses, byCategory, loading: query.isLoading, addExpense, deleteExpense }
}
