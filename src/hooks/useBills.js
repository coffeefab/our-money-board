import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { monthKey, billDueDateForMonth } from '../lib/dates.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useBills(householdId, mKey = monthKey()) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['bills', householdId, mKey],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getBills(mKey)

      const [tmplRes, billsRes] = await Promise.all([
        supabase.from('bill_templates').select('*').eq('household_id', householdId).eq('active', true),
        supabase.from('bills').select('*').eq('household_id', householdId).eq('month_key', mKey)
      ])
      if (tmplRes.error) throw tmplRes.error
      if (billsRes.error) throw billsRes.error

      const templates = tmplRes.data || []
      const bills = billsRes.data || []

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
        const { data: newRows, error } = await supabase.from('bills').insert(inserts).select()
        if (error && error.code !== '23505') throw error
        if (newRows) bills.push(...newRows)
      }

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

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['bills', householdId, mKey] })
    qc.invalidateQueries({ queryKey: ['alerts'] })
  }

  const markPaid = useMutation({
    mutationFn: async ({ id, paid_by, paid_from, paid_at }) => {
      if (IS_DEMO) {
        demoStore.markPaid({ id, paid_by, paid_from, paid_at })
        return
      }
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
    onSuccess: invalidate
  })

  const markUnpaid = useMutation({
    mutationFn: async id => {
      if (IS_DEMO) {
        demoStore.markUnpaid(id)
        return
      }
      const { error } = await supabase
        .from('bills')
        .update({ paid: false, paid_at: null, paid_by: null, paid_from: null })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate
  })

  const createOneOff = useMutation({
    mutationFn: async ({ name, amount, category, due_date, paid }) => {
      if (IS_DEMO) {
        demoStore.createOneOffBill({ name, amount, category, due_date, paid })
        return
      }
      const due = due_date || new Date().toISOString().slice(0, 10)
      const { error } = await supabase.from('bills').insert({
        household_id: householdId,
        template_id: null,
        month_key: due.slice(0, 7),
        name,
        amount,
        category: category || 'misc',
        due_date: due,
        paid: !!paid,
        paid_at: paid ? new Date().toISOString() : null
      })
      if (error) throw error
    },
    onSuccess: invalidate
  })

  const createTemplate = useMutation({
    mutationFn: async input => {
      if (IS_DEMO) {
        demoStore.createTemplate(input)
        return
      }
      const { error } = await supabase.from('bill_templates').insert({
        household_id: householdId,
        name: input.name,
        amount: Number(input.amount) || 0,
        category: input.category || 'misc',
        due_day: Number(input.due_day) || 1,
        autopay: !!input.autopay,
        default_paid_by: input.default_paid_by || null,
        default_paid_from: input.default_paid_from || null,
        active: true
      })
      if (error) throw error
    },
    onSuccess: () => {
      invalidate()
      qc.invalidateQueries({ queryKey: ['bill_templates', householdId] })
    }
  })

  const updateTemplate = useMutation({
    mutationFn: async ({ id, ...patch }) => {
      if (IS_DEMO) {
        demoStore.updateTemplate({ id, ...patch })
        return
      }
      // Update the template, then update unpaid bills tied to it
      const { error: tErr } = await supabase
        .from('bill_templates')
        .update(patch)
        .eq('id', id)
      if (tErr) throw tErr
      const { data: tmpl } = await supabase
        .from('bill_templates')
        .select('due_day')
        .eq('id', id)
        .single()
      const billPatch = {}
      if (patch.name !== undefined) billPatch.name = patch.name
      if (patch.amount !== undefined) billPatch.amount = patch.amount
      if (patch.category !== undefined) billPatch.category = patch.category
      if (Object.keys(billPatch).length) {
        await supabase
          .from('bills')
          .update(billPatch)
          .eq('template_id', id)
          .eq('paid', false)
      }
      if (patch.due_day !== undefined) {
        // Re-derive due_date for the current month's unpaid instance
        const month = mKey
        const { billDueDateForMonth } = await import('../lib/dates.js')
        await supabase
          .from('bills')
          .update({ due_date: billDueDateForMonth(month, tmpl?.due_day || patch.due_day) })
          .eq('template_id', id)
          .eq('month_key', month)
          .eq('paid', false)
      }
    },
    onSuccess: () => {
      invalidate()
      qc.invalidateQueries({ queryKey: ['bill_templates', householdId] })
    }
  })

  const deleteTemplate = useMutation({
    mutationFn: async id => {
      if (IS_DEMO) {
        demoStore.deleteTemplate(id)
        return
      }
      // Soft-delete the template and remove unpaid instances
      const { error: tErr } = await supabase
        .from('bill_templates')
        .update({ active: false })
        .eq('id', id)
      if (tErr) throw tErr
      await supabase.from('bills').delete().eq('template_id', id).eq('paid', false)
    },
    onSuccess: () => {
      invalidate()
      qc.invalidateQueries({ queryKey: ['bill_templates', householdId] })
    }
  })

  const deleteBill = useMutation({
    mutationFn: async id => {
      if (IS_DEMO) {
        demoStore.deleteBill(id)
        return
      }
      const { error } = await supabase.from('bills').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate
  })

  return {
    bills: query.data || [],
    loading: query.isLoading,
    error: query.error,
    markPaid,
    markUnpaid,
    createOneOff,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    deleteBill
  }
}
