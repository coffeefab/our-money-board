import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'
import { IS_DEMO } from '../lib/demoMode.js'
import { demoStore } from '../lib/demoStore.js'

export function useAuth() {
  const [user, setUser] = useState(IS_DEMO ? demoStore.fakeUser : null)
  const [loading, setLoading] = useState(!IS_DEMO)

  useEffect(() => {
    if (IS_DEMO) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email, password) => {
    if (IS_DEMO) {
      setUser(demoStore.fakeUser)
      return
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    if (IS_DEMO) {
      setUser(null)
      return
    }
    await supabase.auth.signOut()
  }, [])

  return { user, loading, signIn, signOut }
}
