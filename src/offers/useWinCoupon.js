import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { awardCoupon } from '../games/wallet'
import { gameOffersApi } from '../api/client'
import { listFrom, normalizeOffer } from './normalize'

const KEY = 'nexora.playOffer'
// Called when the shopper taps "Play" on an offer card, so the game knows which product it is for.
export const rememberOffer = (offer) => { try { sessionStorage.setItem(KEY, JSON.stringify(offer)) } catch { /* storage blocked */ } }
const recall = (id) => { try { const o = JSON.parse(sessionStorage.getItem(KEY)); return o && o.id === id ? o : null } catch { return null } }

// Games call this to hand out the prize. With ?offer=ID in the URL the coupon is for that offer's product
// at the owner's discount; without it the game gives its normal generic coupon.
export function useWinCoupon(game, defaultPercent) {
  const [sp] = useSearchParams()
  const offerId = sp.get('offer')
  const offer = useRef(offerId ? recall(offerId) : null)
  useEffect(() => {
    if (!offerId || offer.current) return
    gameOffersApi.list().then((r) => { offer.current = listFrom(r).map(normalizeOffer).find((o) => o.id === offerId) || null }).catch(() => {})
  }, [offerId])
  return useCallback((percent) => {
    const o = offer.current
    if (o && o.percent > 0) {
      return awardCoupon({ game, percent: o.percent, offerId: o.id, productId: o.productId, productName: o.productName, shopId: o.shopId })
    }
    return awardCoupon({ game, percent: percent ?? defaultPercent })
  }, [game, defaultPercent])
}
