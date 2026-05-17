import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useSavings(householdId) {
  const qc = useQueryClient()

  const goalsQuery = useQuery({
    queryKey: ['savings_goals', householdId],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getGoals()

      const { data, error } = await supabase
        .from('savings_goals')
        .select('*')
        .eq('household_id', householdId)
        .order('sort_order')
      if (error) throw error
      return data || []
    }
  })

  const snapshotQuery = useQuery({
    queryKey: ['savings_snapshot', householdId],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getLatestSnapshot()

      const { data, error } = await supabase
        .from('savings_snapshots')
        .select('*')
        .eq('household_id', householdId)
        .order('recorded_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) throw error
      return data
    }
  })

  const recordSnapshot = useMutation({
    mutationFn: async ({ total_balance, note, recorded_by }) => {
      if (IS_DEMO) {
        demoStore.recordSnapshot({ total_balance, note, recorded_by })
        return
      }
      const { error } = await supabase.from('savings_snapshots').insert({
        household_id: householdId,
        total_balance,
        note: note || null,
        recorded_by: recorded_by || null,
        recorded_at: new Date().toISOString()
      })
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['savings_snapshot', householdId] })
      qc.invalidateQueries({ queryKey: ['alerts'] })
    }
  })

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...patch }) => {
      if (IS_DEMO) {
        demoStore.updateGoal({ id, ...patch })
        return
      }
      const { error } = await supabase.from('savings_goals').update(patch).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['savings_goals', householdId] })
    }
  })

  return {
    goals: goalsQuery.data || [],
    snapshot: snapshotQuery.data || null,
    loading: goalsQuery.isLoading || snapshotQuery.isLoading,
    recordSnapshot,
    updateGoal
  }
}
