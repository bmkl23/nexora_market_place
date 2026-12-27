import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { techApi } from './techApi'
import { t, Ico, iconFor, useLoad, LoadState, ProductBrowser, HeroCard } from './techUi'

export default function TechHome() {
  const { auth } = useAuth()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const s = useLoad(() => techApi.browse(), [])
  if (auth?.role === 'owner') return <Navigate to="/tech/owner" replace /> // owners work in their own area
  const go = (e) => { e.preventDefault(); nav(`/tech/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`) }
  const products = s.data?.products || [], cats = s.data?.categories || []

  return (
    <>
      <section className={t('hero')} style={{ padding: 0 }}>
        <div className={t('wrap')}>
          <div>
            <span className={t('eyebrow')}>Approved members only</span>
            <h1>Find the right <em>software</em> and tech help for your business.</h1>
            <p className={t('lead')}>Browse software, apps and technical solutions from approved owners. Try the demo, then place your bid.</p>
            <form className={t('hero-search')} onSubmit={go}>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you need? e.g. fleet, POS, website" aria-label="What do you need" />
              <button className={t('btn accent')}>Search</button>
            </form>
            {cats.length > 0 && <div className={t('quick')}><span>Browse:</span>{cats.slice(0, 4).map((c) => <Link key={c} to={`/tech/products?cat=${encodeURIComponent(c)}`}>{c}</Link>)}</div>}
            <div className={t('stats')}>
              <div><b>{s.loading ? '–' : products.length}</b><span>Products</span></div>
              <div><b>{s.loading ? '–' : cats.length}</b><span>Categories</span></div>
            </div>
          </div>
          <div className={t('visual')} aria-hidden="true">
            <HeroCard note="Find your next solution." small="Approved owners · Live demos" />
          </div>
        </div>
      </section>

      {cats.length > 0 && (
        <section>
          <div className={t('wrap')}>
            <div className={t('sec-head')}><div><h2>Browse by category</h2><p>Start with what you need.</p></div></div>
            <div className={t('cats')}>
              {cats.map((c) => (
                <Link key={c} className={t('cat')} to={`/tech/products?cat=${encodeURIComponent(c)}`}>
                  <span className={t('ic')}><Ico name={iconFor(c)} /></span><b>{c}</b><span>{products.filter((p) => p.category === c).length} products</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="solutions" style={{ paddingTop: 0 }}>
        <div className={t('wrap')}>
          <div className={t('sec-head')}><div><h2>Latest products</h2><p>Listed by approved tech owners.</p></div><Link className={t('link')} to="/tech/products">View all</Link></div>
          <LoadState s={s}><ProductBrowser products={products} categories={cats} limit={8} onChanged={s.reload} /></LoadState>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className={t('wrap')}>
          <div className={t('sec-head')}><div><h2>How it works</h2></div></div>
          <div className={t('steps')}>
            <div className={t('step')}><h3>Browse and compare</h3><p>Look at descriptions, categories and live demos.</p></div>
            <div className={t('step')}><h3>Try the demo</h3><p>Open the demo and use the test login the owner provides.</p></div>
            <div className={t('step')}><h3>Place your bid</h3><p>Send your bid. Follow it under My bids.</p></div>
          </div>
        </div>
      </section>
    </>
  )
}
