import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { weekKey } from '../lib/dates.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useCheckins(householdId) {
  const qc = useQueryClient()
  const wKey = weekKey()

  const query = useQuery({
    queryKey: ['checkin', householdId, wKey],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getCheckin(wKey)

      const { data, error } = await supabase
        .from('checkins')
        .select('*')
        .eq('household_id', householdId)
        .eq('week_key', wKey)
        .maybeSingle()
      if (error) throw error
      return data
    }
  })

  const saveCheckin = useMutation({
    mutationFn: async ({ answers, notes, completed_by }) => {
      if (IS_DEMO) {
        demoStore.saveCheckin({ week_key: wKey, answers, notes, completed_by })
        return
      }
      const { error } = await supabase.from('checkins').upsert(
        {
          household_id: householdId,
          week_key: wKey,
          completed_by: completed_by || null,
          notes: notes || null,
          answers: answers || {}
        },
        { onConflict: 'household_id,week_key' }
      )
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['checkin', householdId, wKey] })
      qc.invalidateQueries({ queryKey: ['alerts'] })
    }
  })

  return {
    checkin: query.data,
    hasCheckin: !!query.data,
    loading: query.isLoading,
    saveCheckin,
    weekKey: wKey
  }
}
