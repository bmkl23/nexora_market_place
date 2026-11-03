import { useEffect, useState } from 'react'
import { shopsApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { FALLBACK_CATEGORIES } from '../market/config'

export const shopId = (s) => s.id || s._id
const cache = new Map()
const fetchCategory = (c) => {
  if (!cache.has(c)) {
    cache.set(c, shopsApi.byCategory(c).then((r) => (r?.shops || []).map((s) => ({ ...s, category: s.category || c })))
      .catch((e) => { cache.delete(c); throw e }))
  }
  return cache.get(c)
}

// Category list: from the API when logged in, otherwise a fallback list.
export function useCategories() {
  const { auth } = useAuth()
  const [cats, setCats] = useState(FALLBACK_CATEGORIES)
  useEffect(() => {
    if (!auth) { setCats(FALLBACK_CATEGORIES); return }
    shopsApi.categories().then((r) => {
      const list = (Array.isArray(r) ? r : r?.categories || []).map((c) => (typeof c === 'string' ? c : c.name)).filter(Boolean)
      if (list.length) { const seen = new Set(); setCats([...list, ...FALLBACK_CATEGORIES].filter((c) => { const k = c.toLowerCase(); return seen.has(k) ? false : seen.add(k) })) }
    }).catch(() => {})
  }, [auth])
  return cats
}

// Shops for one category, or for all given categories.
export function useShops(categories) {
  const key = categories.join('|')
  const [state, setState] = useState({ loading: true, shops: [], error: '' })
  useEffect(() => {
    let live = true
    setState((s) => ({ ...s, loading: true, error: '' }))
    Promise.allSettled(categories.map(fetchCategory)).then((res) => {
      if (!live) return
      const shops = res.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
      const failed = res.length > 0 && res.every((r) => r.status === 'rejected')
      setState({ loading: false, shops, error: failed ? res[0].reason?.message || 'Could not load shops.' : '' })
    })
    return () => { live = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return state
}
