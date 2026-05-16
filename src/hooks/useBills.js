import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { monthKey, billDueDateForMonth } from '../lib/dates.js'

export function useBills(householdId, mKey = monthKey()) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['bills', householdId, mKey],
    enabled: !!householdId,
    queryFn: async () => {
      // 1. Fetch active templates and existing bills for the month in parallel.
      const [tmplRes, billsRes] = await Promise.all([
        supabase.from('bill_templates')
          .select('*').eq('household_id', householdId).eq('active', true),
        supabase.from('bills')
          .select('*').eq('household_id', householdId).eq('month_key', mKey)
      ])
      if (tmplRes.error) throw tmplRes.error
      if (billsRes.error) throw billsRes.error

      const templates = tmplRes.data || []
      const bills = billsRes.data || []

      // 2. Find templates with no bill row this month, insert them.
      const haveTpl = new Set(bills.map(b => b.template_id).filter(Boolean))
      const missing = templates.filter(t => !haveTpl.has(t.id))

      if (missing.length) {
        const inserts = missing.map(t => ({
          household_id: householdId,
          template_id: t.id,
          month_key: mKey,
          name: t.name,
          amount: t.amount,
          category: t.category,
          due_date: billDueDateForMonth(mKey, t.due_day),
          paid: false,
          paid_by: null,
          paid_from: null
        }))
        const { data: newRows, error } = await supabase
          .from('bills')
          .insert(inserts)
          .select()
        if (error && error.code !== '23505') throw error // ignore duplicate races
        if (newRows) bills.push(...newRows)
      }

      // 3. Decorate each bill with its template (for autopay, default paid_by/paid_from).
      const tmplById = Object.fromEntries(templates.map(t => [t.id, t]))
      return bills
        .map(b => ({
          ...b,
          autopay: b.template_id ? !!tmplById[b.template_id]?.autopay : false,
          default_paid_by: b.template_id ? tmplById[b.template_id]?.default_paid_by : null,
          default_paid_from: b.template_id ? tmplById[b.template_id]?.default_paid_from : null
        }))
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    }
  })

  const markPaid = useMutation({
    mutationFn: async ({ id, paid_by, paid_from, paid_at }) => {
      const { error } = await supabase
        .from('bills')
        .update({
          paid: true,
          paid_at: paid_at || new Date().toISOString(),
          paid_by,
          paid_from
        })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bills', householdId, mKey] })
      qc.invalidateQueries({ queryKey: ['alerts'] })
    }
  })

  const markUnpaid = useMutation({
    mutationFn: async id => {
      const { error } = await supabase
        .from('bills')
        .update({ paid: false, paid_at: null, paid_by: null, paid_from: null })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bills', householdId, mKey] })
      qc.invalidateQueries({ queryKey: ['alerts'] })
    }
  })

  return {
    bills: query.data || [],
    loading: query.isLoading,
    error: query.error,
    markPaid,
    markUnpaid
  }
}
