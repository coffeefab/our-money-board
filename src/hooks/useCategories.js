import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'

export function useCategories(householdId) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: ['categories', householdId],
    enabled: !!householdId,
    queryFn: async () => {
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
