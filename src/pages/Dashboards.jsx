import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { shopsApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import ShopCard from '../components/ShopCard'
import { shopId } from '../hooks/useShops'
import ManagePanel from '../owner/ManagePanel'

function Dashboard({ title, load, owner }) {
  const { auth } = useAuth()
  const [st, setSt] = useState({ loading: true, shops: [], error: '' })
  const [managing, setManaging] = useState(null)   // shop whose manage panel is open
  useEffect(() => {
    if (!managing) return
    const esc = (e) => e.key === 'Escape' && setManaging(null)
    document.body.style.overflow = 'hidden'; window.addEventListener('keydown', esc)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc) }
  }, [managing])
  useEffect(() => {
    let live = true
    load().then((r) => live && setSt({ loading: false, shops: Array.isArray(r) ? r : r?.shops || [], error: '' }))
      .catch((e) => live && setSt({ loading: false, shops: [], error: e.message }))
    return () => { live = false }
  }, [load])
  return (
    <div className="container section page-top">
      <div className="sec-head">
        <div><h1 className="page-title">{title}</h1><p className="sec-sub">Signed in as {auth.contact || auth.role}</p></div>
        {owner && <div style={{ display: 'flex', gap: '.6rem' }}><Link className="btn btn-filled btn-small shape-pill" to="/owner/shop/new">Create shop</Link><Link className="btn btn-outline btn-small shape-pill" to="/owner/themes">Theme library</Link></div>}
      </div>
      {st.loading && <div className="shops-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
      {st.error && <div className="notice" role="alert"><b>Could not load shops.</b><p>{st.error}</p></div>}
      {!st.loading && !st.error && !st.shops.length && <div className="notice"><b>No shops yet.</b><p>Shops you create will appear here.</p></div>}
      {st.shops.length > 0 && (
        <div className="shops-grid">
          {st.shops.map((s) => owner ? (
            <div key={shopId(s)} className="owner-shop">
              <ShopCard shop={s} />
            </div>
          ) : <ShopCard key={shopId(s)} shop={s} />)}
        </div>
      )}
      {managing && (
        <div className="mp-drawer" role="dialog" aria-modal="true" aria-label={`Manage ${managing.name}`}>
          <div className="mp-scrim" onClick={() => setManaging(null)} />
          <div className="mp-sheet"><ManagePanel shop={managing} shopId={shopId(managing)} onClose={() => setManaging(null)} /></div>
        </div>
      )}
    </div>
  )
}
export const OwnerDashboard = () => <Dashboard title="Your shops" load={shopsApi.mine} owner />
export const AdminDashboard = () => <Dashboard title="All shops" load={shopsApi.all} />
