import { useCallback, useEffect, useState } from 'react'
import { uid } from '../lib/format'

type WithId = { id: string }

const PREFIX = 'tp:'
const EVENT = 'tp-store-change'

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

function write<T>(key: string, value: T[]) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
}

function sortItems<T extends Record<string, unknown>>(
  items: T[],
  field: string,
  direction: 'asc' | 'desc',
) {
  return [...items].sort((a, b) => {
    const av = a[field] as number | string | undefined
    const bv = b[field] as number | string | undefined
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    if (av < bv) return direction === 'asc' ? -1 : 1
    if (av > bv) return direction === 'asc' ? 1 : -1
    return 0
  })
}

/**
 * Local-first collection store backed by localStorage.
 * Keeps every hook instance for the same collection in sync via a window event.
 */
export function useCollection<T extends WithId>(
  name: string,
  orderField: string = 'createdAt',
  direction: 'asc' | 'desc' = 'desc',
) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(() => {
    const data = read<T>(name)
    setItems(sortItems(data as never, orderField, direction))
    setLoading(false)
  }, [name, orderField, direction])

  useEffect(() => {
    refresh()
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (detail === name || detail === undefined) refresh()
    }
    window.addEventListener(EVENT, handler)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(EVENT, handler)
      window.removeEventListener('storage', refresh)
    }
  }, [name, refresh])

  async function add(data: Omit<T, 'id'>) {
    const all = read<T>(name)
    const item = { ...(data as object), id: uid() } as T
    write(name, [...all, item])
  }

  async function update(id: string, data: Partial<Omit<T, 'id'>>) {
    const all = read<T>(name)
    write(
      name,
      all.map((it) => (it.id === id ? ({ ...it, ...data } as T) : it)),
    )
  }

  async function set(id: string, data: Omit<T, 'id'>) {
    const all = read<T>(name)
    const exists = all.some((it) => it.id === id)
    const next = exists
      ? all.map((it) => (it.id === id ? ({ ...data, id } as T) : it))
      : [...all, { ...(data as object), id } as T]
    write(name, next)
  }

  async function remove(id: string) {
    const all = read<T>(name)
    write(
      name,
      all.filter((it) => it.id !== id),
    )
  }

  return { items, loading, error: null as string | null, add, update, set, remove }
}
