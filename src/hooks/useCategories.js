import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useCategories(householdId) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['categories', householdId],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getCategories()

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('household_id', householdId)
        .order('sort_order')
      if (error) throw error
      return data || []
    }
  })

  const updateLimit = useMutation({
    mutationFn: async ({ id, monthly_limit }) => {
      if (IS_DEMO) {
        demoStore.updateLimit({ id, monthly_limit })
        return
      }
      const { error } = await supabase
        .from('categories')
        .update({ monthly_limit })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories', householdId] })
      qc.invalidateQueries({ queryKey: ['alerts'] })
    }
  })

  return { categories: query.data || [], loading: query.isLoading, updateLimit }
}
