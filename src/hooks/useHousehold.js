import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase.js'
import { useAuth } from './useAuth.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useHousehold() {
  const { user } = useAuth()
  const userId = user?.id

  const query = useQuery({
    queryKey: ['household', userId, IS_DEMO ? 'demo' : 'live'],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      if (IS_DEMO) {
        return {
          householdId: demoStore.household().id,
          household: demoStore.household(),
          member: demoStore.member()
        }
      }
      const { data: member, error } = await supabase
        .from('members')
        .select('id, household_id, display_name, household:households (id, name, income)')
        .eq('user_id', userId)
        .maybeSingle()
      if (error) throw error
      if (!member) return { member: null, household: null, householdId: null }
      return {
        member: { id: member.id, display_name: member.display_name },
        household: member.household,
        householdId: member.household_id
      }
    }
  })

  return {
    householdId: query.data?.householdId ?? null,
    household: query.data?.household ?? null,
    member: query.data?.member ?? null,
    loading: query.isLoading,
    error: query.error
  }
}
