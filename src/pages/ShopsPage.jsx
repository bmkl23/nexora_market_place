import './shops-search.css'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useCategories, useShops } from '../hooks/useShops'
import ShopCard from '../components/ShopCard'

export default function ShopsPage() {
  const { category } = useParams()
  const [sp] = useSearchParams()
  const q = (sp.get('q') || '').trim().toLowerCase()
  const terms = q.split(/\s+/).filter(Boolean)
  const cats = useCategories()
  const { shops, loading, error } = useShops(category ? [category] : cats)
  // every word typed must appear in the shop's name, description or category
  const list = terms.length ? shops.filter((s) => { const hay = `${s.name} ${s.description} ${s.category || ''}`.toLowerCase(); return terms.every((w) => hay.includes(w)) }) : shops

  return (
    <div className="container section page-top">
     <div className="panel">
      <div className="head-card">
        <h1 className="page-title">{category || 'All shops'}</h1>
        <p className="sec-sub">{q ? <>Results for “{sp.get('q')}” <Link to={category ? `/c/${encodeURIComponent(category)}` : '/shops'} className="clear-search">Clear search</Link></> : 'Browse every shop on NexOra.'}</p>
      </div>
      <div className="cat-chips">
        <Link to={`/shops${sp.get('q') ? `?q=${encodeURIComponent(sp.get('q'))}` : ''}`} className={!category ? 'on' : ''}>All</Link>
        {cats.map((c) => <Link key={c} to={`/c/${encodeURIComponent(c)}${sp.get('q') ? `?q=${encodeURIComponent(sp.get('q'))}` : ''}`} className={c === category ? 'on' : ''}>{c}</Link>)}
      </div>
      {loading && <div className="shops-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
      {!loading && error && <div className="notice" role="alert"><b>Could not load shops.</b><p>{error}</p></div>}
      {!loading && !error && !list.length && <div className="notice"><b>No shops found.</b><p>{q ? `Nothing matches “${sp.get('q')}”. Try fewer words or another category.` : 'Try another category or search.'}</p></div>}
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
