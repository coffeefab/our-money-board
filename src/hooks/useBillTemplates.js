import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useBillTemplates(householdId) {
  return useQuery({
    queryKey: ['bill_templates', householdId],
    enabled: !!householdId,
    queryFn: async () => {
      if (IS_DEMO) return demoStore.getTemplates()
      const { data, error } = await supabase
        .from('bill_templates')
        .select('*')
        .eq('household_id', householdId)
        .eq('active', true)
        .order('due_day')
      if (error) throw error
      return data || []
    }
  })
}
