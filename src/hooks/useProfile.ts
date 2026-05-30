import { useCallback, useEffect, useState } from 'react'
import type { Profile } from '../types'

const KEY = 'tp:profile'
const EVENT = 'tp-store-change'

function readProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Profile) : {}
  } catch {
    return {}
  }
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile>({})
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(() => {
    setProfile(readProfile())
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
    const handler = (e: Event) => {
      if ((e as CustomEvent).detail === 'profile') refresh()
    }
    window.addEventListener(EVENT, handler)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(EVENT, handler)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  const save = useCallback(async (data: Partial<Profile>) => {
    const next = { ...readProfile(), ...data, updatedAt: Date.now() }
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(EVENT, { detail: 'profile' }))
    setProfile(next)
  }, [])

  return { profile, loading, save }
}
