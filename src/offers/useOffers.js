import { useCallback, useEffect, useState } from 'react'
import { gameOffersApi } from '../api/client'
import { listFrom, normalizeGame, normalizeOffer } from './normalize'

// Offers shoppers can play for right now (public, no login). Only active ones.
export function usePublicOffers() {
  const [st, setSt] = useState({ loading: true, offers: [], raw: null, error: '' })
  useEffect(() => {
    let live = true
    gameOffersApi.list()
      .then((r) => live && setSt({ loading: false, offers: listFrom(r).map(normalizeOffer).filter((o) => o.active), raw: r, error: '' }))
      .catch((e) => live && setSt({ loading: false, offers: [], raw: null, error: e.message }))
    return () => { live = false }
  }, [])
  return st
}

// The signed-in owner's own offers + the list of games they can pick from.
export function useOwnerOffers(enabled = true) {
  const [st, setSt] = useState({ loading: true, offers: [], games: [], rawGames: null, error: '', gamesError: '' })
  const load = useCallback(async () => {
    const [o, g] = await Promise.allSettled([gameOffersApi.mine(), gameOffersApi.games()])
    setSt({
      loading: false,
      offers: o.status === 'fulfilled' ? listFrom(o.value).map(normalizeOffer) : [],
      error: o.status === 'rejected' ? o.reason?.message || 'Could not load offers.' : '',
      games: g.status === 'fulfilled' ? listFrom(g.value).map(normalizeGame).filter((x) => x.id) : [],
      rawGames: g.status === 'fulfilled' ? g.value : null,
      gamesError: g.status === 'rejected' ? g.reason?.message || 'Could not load games.' : '',
    })
  }, [])
  useEffect(() => { if (enabled) load() }, [load, enabled])
  return { ...st, reload: load }
}
