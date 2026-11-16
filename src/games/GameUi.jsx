import { useEffect } from 'react'
// Loads Google fonts used by the game screens (browser only; falls back to system fonts if blocked).
export function useGameFont(href, id) {
  useEffect(() => {
    if (document.getElementById(id)) return
    const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l)
  }, [href, id])
}
export function CouponToast({ coupon, onClose, tone = 'dark' }) {
  if (!coupon) return null
  return (
    <div className={`gm-coupon ${tone}`} role="status">
      <b>{coupon.percent}% off unlocked</b>
      <code>{coupon.code}</code>
      <small>{coupon.productName ? `Valid on ${coupon.productName}. Applied in your cart.` : 'Saved to your coupon wallet. Use it at checkout.'}</small>
      <button type="button" onClick={onClose}>Nice</button>
    </div>
  )
}
