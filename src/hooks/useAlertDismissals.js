import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'

export function useAlertDismissals(householdId) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['alert_dismissals', householdId],
    enabled: !!householdId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('alert_dismissals')
        .select('alert_key')
        .eq('household_id', householdId)
      if (error) throw error
      return new Set((data || []).map(r => r.alert_key))
    }
  })

  const dismiss = useMutation({
    mutationFn: async alertKey => {
      const { error } = await supabase
        .from('alert_dismissals')
        .upsert(
          { household_id: householdId, alert_key: alertKey },
          { onConflict: 'household_id,alert_key' }
        )
      if (error) throw error
    },
    onMutate: async alertKey => {
      // optimistic: add to the set immediately
      const prev = qc.getQueryData(['alert_dismissals', householdId])
      const next = new Set(prev || [])
      next.add(alertKey)
      qc.setQueryData(['alert_dismissals', householdId], next)
      return { prev }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(['alert_dismissals', householdId], ctx.prev)
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['alert_dismissals', householdId] })
    }
  })

  return { dismissed: query.data || new Set(), dismiss }
}
