import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const Ctx = createContext(null)
export const useShop = () => useContext(Ctx)

// Minimal client-side cart + wishlist. Swap for API calls (add_order) when ready.
const load = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } }

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => load('nexora.cart', []))
  const [wish, setWish] = useState(() => new Set(load('nexora.wish', [])))
  const [toast, setToast] = useState('')

  useEffect(() => { localStorage.setItem('nexora.cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('nexora.wish', JSON.stringify([...wish])) }, [wish])
  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 1800) }
  const addToCart = useCallback((p) => {
    setCart((c) => {
      const i = c.findIndex((x) => x.id === p.id)
      return i >= 0 ? c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x)) : [...c, { ...p, qty: 1 }]
    })
    say(`${p.name} added to cart`)
  }, [])
  const toggleWish = useCallback((p) => setWish((s) => {
    const n = new Set(s); n.has(p.id) ? n.delete(p.id) : n.add(p.id); return n
  }), [])

  const setQty = useCallback((id, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.id !== id) : c.map((x) => (x.id === id ? { ...x, qty } : x)))), [])
  const value = useMemo(() => ({
    cart, setQty, cartCount: cart.reduce((a, x) => a + x.qty, 0), wishCount: wish.size,
    addToCart, toggleWish, isWished: (id) => wish.has(id),
  }), [cart, wish, addToCart, toggleWish])

  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  )
}
