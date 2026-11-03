import { Link } from 'react-router-dom'
import { useShop } from '../state/ShopState'
import { money } from '../components/ProductCard'
import Art from '../components/Art'

export function CartPage() {
  const { cart, setQty } = useShop()
  const total = cart.reduce((a, x) => a + (x.price || 0) * x.qty, 0)
  const priced = cart.every((x) => x.price != null)
  return (
    <div className="container section page-top">
      <div className="head-card"><h1 className="page-title">Your cart</h1></div>
      {!cart.length ? (
        <div className="notice"><b>Your cart is empty.</b><p>Add something from any shop.</p><Link className="btn btn-filled btn-small shape-pill" to="/shops">Browse shops</Link></div>
      ) : (
        <div className="cart-list">
          {cart.map((x) => (
            <div className="cart-row" key={x.id}>
              <div className="cart-thumb"><Art seed={x.seed || 0} /></div>
              <div className="cart-info"><b>{x.name}</b>{x.price != null && <span className="muted">{money(x.price)}</span>}</div>
              <div className="qty">
                <button aria-label="Decrease" onClick={() => setQty(x.id, x.qty - 1)}>−</button><span>{x.qty}</span>
                <button aria-label="Increase" onClick={() => setQty(x.id, x.qty + 1)}>+</button>
              </div>
              <button className="btn btn-ghost btn-small shape-pill" onClick={() => setQty(x.id, 0)}>Remove</button>
            </div>
          ))}
          <div className="cart-total"><span>Total</span><b>{priced ? money(total) : 'Prices not available yet'}</b></div>
          <p className="count-chip">Checkout and coupons arrive in the next phase.</p>
        </div>
      )}
    </div>
  )
}
