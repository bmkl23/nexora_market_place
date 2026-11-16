import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { shopsApi } from '../api/client'
import { shopId as idOf } from '../hooks/useShops'
import { useOwnerOffers } from '../offers/useOffers'
import ManagePanel from './ManagePanel'
import './owner.css'

// When the shop's own owner opens the shop page they get an owner view: no cart or wishlist,
// just their products with the live game offer on each, and a button that opens the manage panel.
const Ctx = createContext(null)
export const useOwnerView = () => useContext(Ctx)

export function OwnerViewProvider({ shop, children }) {
  const { auth } = useAuth()
  const [mine, setMine] = useState(false)
  const [asShopper, setAsShopper] = useState(false)
  const [open, setOpen] = useState(false)
  const id = shop ? idOf(shop) : null
  const isOwner = auth?.role === 'owner' && !!id

  useEffect(() => {
    if (!isOwner) { setMine(false); return }
    let live = true
    shopsApi.mine().then((r) => { const list = Array.isArray(r) ? r : r?.shops || []; if (live) setMine(list.some((s) => idOf(s) === id)) }).catch(() => live && setMine(false))
    return () => { live = false }
  }, [isOwner, id])

  const off = useOwnerOffers(mine)             // only loads once we know this is the owner's own shop
  useEffect(() => {
    if (!open) return
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.body.style.overflow = 'hidden'; window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc) }
  }, [open])

  const value = useMemo(() => ({
    owner: mine && !asShopper, canSwitch: mine, asShopper, setAsShopper, manage: () => setOpen(true),
    offerFor: (productId) => off.offers.find((o) => o.productId === productId && o.active) || null,
  }), [mine, asShopper, off.offers])

  return (
    <Ctx.Provider value={value}>
      {mine && <OwnerBar shop={shop} />}
      {children}
      {open && (
        <div className="mp-drawer" role="dialog" aria-modal="true" aria-label={`Manage ${shop?.name}`}>
          <div className="mp-scrim" onClick={() => setOpen(false)} />
          <div className="mp-sheet"><ManagePanel shop={shop} shopId={id} onClose={() => { setOpen(false); off.reload(); window.dispatchEvent(new Event('nexora:products')) }} /></div>
        </div>
      )}
    </Ctx.Provider>
  )
}

function OwnerBar({ shop }) {
  const v = useOwnerView()
  return (
    <div className="ov-bar" role="region" aria-label="Owner tools">
      <span className="ov-dot" aria-hidden="true" />
      <span className="ov-text"><b>{v.asShopper ? 'Shopper preview' : 'Owner view'}</b> · {shop?.name}</span>
      <div className="ov-actions">
        <button type="button" className="ov-btn" onClick={() => v.setAsShopper(!v.asShopper)}>{v.asShopper ? 'Back to owner view' : 'See as shopper'}</button>
        <button type="button" className="ov-btn solid" onClick={v.manage}>Manage shop</button>
      </div>
    </div>
  )
}
