import { Link } from 'react-router-dom'
import { useShop } from '../state/ShopState'
import { money } from '../components/ProductCard'
import Art from '../components/Art'
import { useEffect, useState } from 'react'
import { readCoupons } from '../games/wallet'
import { usableImage } from '../offers/normalize'

export function CartPage() {
  const { cart, setQty } = useShop()
  // Game-offer coupons: a coupon won for a product takes that % off that product in the cart.
  const [coupons, setCoupons] = useState(readCoupons)
  useEffect(() => { const f = () => setCoupons(readCoupons()); window.addEventListener('nexora:coupons', f); return () => window.removeEventListener('nexora:coupons', f) }, [])
  const pct = (x) => Math.max(0, ...coupons.filter((c) => c.productId && c.productId === x.id && !c.used).map((c) => c.percent))
  const line = (x) => (x.price || 0) * x.qty
  const total = cart.reduce((a, x) => a + line(x) * (1 - pct(x) / 100), 0)
  const saved = cart.reduce((a, x) => a + line(x) * (pct(x) / 100), 0)
  const priced = cart.every((x) => x.price != null)
  return (
    <div className="container section page-top">
      <div className="cart-head"><h1>Your cart</h1>{cart.length > 0 && <span>{cart.reduce((a, x) => a + x.qty, 0)} item{cart.reduce((a, x) => a + x.qty, 0) === 1 ? '' : 's'}</span>}</div>
      {!cart.length ? (
        <div className="notice"><b>Your cart is empty.</b><p>Add something from any shop.</p><Link className="btn btn-filled btn-small shape-pill" to="/shops">Browse shops</Link></div>
      ) : (
        <div className="cart-list">
          {cart.map((x) => (
            <div className="cart-row" key={x.id}>
              <div className="cart-thumb">{(() => { const u = [x.image, ...(x.images || [])].map(usableImage).find(Boolean); return u ? <img src={u} alt={x.name} loading="lazy" /> : <Art seed={x.seed || 0} /> })()}</div>
              <div className="cart-info"><b>{x.name}</b>{x.price != null && <span className="muted">{money(x.price)}</span>}{pct(x) > 0 && <span className="cart-coupon">Game coupon: {pct(x)}% off</span>}</div>
              <div className="qty">
                <button aria-label="Decrease" onClick={() => setQty(x.id, x.qty - 1)}>−</button><span>{x.qty}</span>
                <button aria-label="Increase" onClick={() => setQty(x.id, x.qty + 1)}>+</button>
              </div>
              <button className="cart-remove" onClick={() => setQty(x.id, 0)}>Remove</button>
            </div>
          ))}
          {saved > 0 && priced && <div className="cart-total cart-saved"><span>Game coupons saved you</span><b>−{money(saved)}</b></div>}
          <div className="cart-total"><span>Total</span><b>{priced ? money(total) : 'Prices not available yet'}</b></div>
          <p className="cart-note">Checkout arrives in the next phase.</p>
        </div>
      )}
    </div>
  )
}
