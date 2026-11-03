import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useCategories, useShops } from '../hooks/useShops'
import ShopCard from '../components/ShopCard'

export default function ShopsPage() {
  const { category } = useParams()
  const [sp] = useSearchParams()
  const q = (sp.get('q') || '').trim().toLowerCase()
  const cats = useCategories()
  const { shops, loading, error } = useShops(category ? [category] : cats)
  const list = q ? shops.filter((s) => `${s.name} ${s.description}`.toLowerCase().includes(q)) : shops

  return (
    <div className="container section page-top">
     <div className="panel">
      <div className="head-card">
        <h1 className="page-title">{category || 'All shops'}</h1>
        <p className="sec-sub">{q ? `Results for “${sp.get('q')}”` : 'Browse every shop on NexOra.'}</p>
      </div>
      <div className="cat-chips">
        <Link to="/shops" className={!category ? 'on' : ''}>All</Link>
        {cats.map((c) => <Link key={c} to={`/c/${encodeURIComponent(c)}`} className={c === category ? 'on' : ''}>{c}</Link>)}
      </div>
      {loading && <div className="shops-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
      {!loading && error && <div className="notice" role="alert"><b>Could not load shops.</b><p>{error}</p></div>}
      {!loading && !error && !list.length && <div className="notice"><b>No shops found.</b><p>Try another category or search.</p></div>}
      {!loading && list.length > 0 && (
        <>
          <p className="count-chip">{list.length} {list.length === 1 ? 'shop' : 'shops'}</p>
          <div className="shops-grid">{list.map((s) => <ShopCard key={s.id || s._id} shop={s} />)}</div>
        </>
      )}
     </div>
    </div>
  )
}
