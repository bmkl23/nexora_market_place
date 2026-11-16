// Tiny coupon wallet (browser storage). The full wallet + checkout redemption comes in the next phase.
const KEY = 'nexora.coupons'
export const readCoupons = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export function awardCoupon({ game, percent, offerId = null, productId = null, productName = '', shopId = null }) {
  const code = `NX-${game.slice(0, 2).toUpperCase()}${percent}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
  const c = { code, game, percent, won: Date.now(), used: false, offerId, productId, productName, shopId }
  try { localStorage.setItem(KEY, JSON.stringify([c, ...readCoupons()])) } catch { /* storage blocked */ }
  window.dispatchEvent(new Event('nexora:coupons'))
  return c
}
