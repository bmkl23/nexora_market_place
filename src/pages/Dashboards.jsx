import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { shopsApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import ShopCard from '../components/ShopCard'

function Dashboard({ title, load, owner }) {
  const { auth } = useAuth()
  const [st, setSt] = useState({ loading: true, shops: [], error: '' })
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
        {owner && <Link className="btn btn-outline btn-small shape-pill" to="/owner/themes">Theme library</Link>}
      </div>
      {st.loading && <div className="shops-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
      {st.error && <div className="notice" role="alert"><b>Could not load shops.</b><p>{st.error}</p></div>}
      {!st.loading && !st.error && !st.shops.length && <div className="notice"><b>No shops yet.</b><p>Shop creation, products and orders arrive in the dashboard phase.</p></div>}
      {st.shops.length > 0 && <div className="shops-grid">{st.shops.map((s) => <ShopCard key={s.id || s._id} shop={s} />)}</div>}
    </div>
  )
}
export const OwnerDashboard = () => <Dashboard title="Your shops" load={shopsApi.mine} owner />
export const AdminDashboard = () => <Dashboard title="All shops" load={shopsApi.all} />
