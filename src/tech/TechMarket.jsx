import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { techApi, CATEGORIES } from './techApi'
import { Ic, Verified, Star } from './icons'
import { money } from './format'
import './tm.css'

const FILTERS = [{ key: 'all', label: 'All' }, ...CATEGORIES.filter((c) => ['sw', 'dev', 'it', 'sec'].includes(c.key)).map((c) => ({ key: c.key, label: c.short }))]
const catLabel = (k) => CATEGORIES.find((c) => c.key === k)?.label || 'Solution'

export function SolutionCard({ s }) {
  return (
    <article className="item">
      <div className={`thumb ${s.thumb}`}><span className="badge">{catLabel(s.category)}</span><Ic n={s.category} s={46} /></div>
      <div className="body">
        <div className="prov"><Verified /><span>{s.provider}</span></div>
        <h3>{s.title}</h3><p>{s.desc}</p>
        <div className="tags">{s.tags.map((t) => <span key={t} className={/free/i.test(t) ? 'g' : ''}>{t}</span>)}</div>
        <div className="meta"><div className="price"><small>{s.per}</small><b>{money(s.price)}</b></div>{s.rating > 0 && <div className="rate"><Star />{s.rating.toFixed(1)}</div>}</div>
        <Link className="btn dark sm" to={`/tech/solution/${s.id}`}>View solution</Link>
      </div>
    </article>
  )
}

// /tech : the shopping page for software and technical solutions.
export default function TechMarket() {
  const { auth } = useAuth()
  const [items, setItems] = useState(null), [err, setErr] = useState('')
  const [q, setQ] = useState(''), [draft, setDraft] = useState(''), [cat, setCat] = useState('all'), [sort, setSort] = useState('rec')
  const listRef = useRef(null)

  const load = () => { setErr(''); techApi.listings().then(setItems).catch((e) => { setErr(e.message || 'Could not load solutions.'); setItems([]) }) }
  useEffect(load, [])

  const shown = useMemo(() => {
    let l = (items || []).filter((x) => (cat === 'all' || x.category === cat) && (!q || `${x.title} ${x.provider} ${x.desc} ${x.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())))
    if (sort === 'price') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating)
    return l
  }, [items, q, cat, sort])

  const providers = useMemo(() => {
    const m = new Map()
    ;(items || []).forEach((x) => { const p = m.get(x.provider) || { name: x.provider, n: 0, tint: x.thumb }; p.n += 1; m.set(x.provider, p) })
    return [...m.values()].slice(0, 3)
  }, [items])

  const jump = (k) => { setCat(k); listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const search = (e) => { e.preventDefault(); setQ(draft.trim()); listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  return (
    <div className="tm">
      <section className="hero" style={{ padding: 0 }}>
        <div className="wrap">
          <div>
            <span className="eyebrow">Verified providers only</span>
            <h1>Find the right <em>software</em> and tech help for your business.</h1>
            <p className="lead">Compare software, apps and technical services from approved providers. Ask for a demo or a quote in one click.</p>
            <form className="hero-search" onSubmit={search} role="search">
              <input type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="What do you need? e.g. POS, website" aria-label="What do you need" />
              <button className="btn accent">Search</button>
            </form>
            <div className="quick"><span>Popular:</span>{['POS', 'Mobile app', 'Backup', 'Security audit'].map((t) => <a key={t} href="#solutions" onClick={(e) => { e.preventDefault(); setDraft(t); setQ(t); listRef.current?.scrollIntoView({ behavior: 'smooth' }) }}>{t}</a>)}</div>
            <div className="stats"><div><b>{items ? items.length : '–'}</b><span>Solutions</span></div><div><b>{providers.length ? new Set(items.map((i) => i.provider)).size : '–'}</b><span>Verified providers</span></div></div>
          </div>
          <div className="visual" aria-hidden="true">
            <div className="win">
              <div className="win-bar"><i /><i /><i /></div>
              <div className="win-body"><div className="win-side"><i /><i /><i /><i /></div>
                <div className="win-main"><div className="row"><div className="card" /><div className="card" /><div className="card" /></div>
                  <div className="chart"><svg viewBox="0 0 300 120" preserveAspectRatio="none"><path d="M0 90 C40 80 60 50 100 58 S170 95 210 50 S270 20 300 30" fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" /></svg></div></div></div>
            </div>
            <div className="float f1"><span className="dot"><Ic n="sec" s={18} /></span><div>Verified provider<small>Approved by NexOra admin</small></div></div>
            <div className="float f2"><span className="dot"><Ic n="sw" s={18} /></span><div>Free demo<small>Try before you buy</small></div></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head"><div><h2>Browse by category</h2><p>Start with what you need.</p></div></div>
          <div className="cats">
            {CATEGORIES.map((c) => <button type="button" key={c.key} className="cat" onClick={() => jump(c.key === 'con' || c.key === 'net' ? 'all' : c.key)}><span className="ic"><Ic n={c.key} /></span><b>{c.label}</b><span>{c.desc}</span></button>)}
          </div>
        </div>
      </section>

      <section id="solutions" ref={listRef} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head"><div><h2>{q ? `Results for “${q}”` : 'Popular solutions'}</h2><p>{items ? `${shown.length} solution${shown.length === 1 ? '' : 's'} from verified providers.` : 'Loading…'}</p></div>{q && <button type="button" className="link" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={() => { setQ(''); setDraft('') }}>Clear search</button>}</div>
          <div className="filters" role="radiogroup" aria-label="Filter by category">
            {FILTERS.map((f) => <span key={f.key} style={{ display: 'contents' }}><input type="radio" name="tf" id={`tf-${f.key}`} checked={cat === f.key} onChange={() => setCat(f.key)} /><label htmlFor={`tf-${f.key}`}>{f.label}</label></span>)}
            <div className="sort"><label htmlFor="ts" className="sr">Sort</label><select id="ts" value={sort} onChange={(e) => setSort(e.target.value)}><option value="rec">Recommended</option><option value="price">Price: low to high</option><option value="rating">Top rated</option></select></div>
          </div>
          {err && <p className="tm-err" role="alert">{err} <button type="button" className="link" onClick={load}>Try again</button></p>}
          {items === null ? <div className="grid">{[1, 2, 3, 4].map((i) => <div key={i} className="item"><div className="thumb sk" /><div className="body"><i className="sk-line" /><i className="sk-line s" /></div></div>)}</div>
            : !shown.length ? <div className="tm-empty"><b>No solutions found.</b><span>Try another word or category.</span></div>
            : <div className="grid">{shown.map((s) => <SolutionCard key={s.id} s={s} />)}</div>}
        </div>
      </section>

      {!!providers.length && (
        <section style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head"><div><h2>Trusted providers</h2><p>Every provider is reviewed by an admin before they can sell.</p></div></div>
            <div className="provs">
              {providers.map((p) => <div className="pcard" key={p.name}><div className={`av ${p.tint}`}>{p.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div><div><h3>{p.name}<Verified /></h3><p>Approved NexOra provider.</p><small>{p.n} solution{p.n === 1 ? '' : 's'}</small></div></div>)}
            </div>
          </div>
        </section>
      )}

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head"><div><h2>How it works</h2></div></div>
          <div className="steps">
            <div className="step"><h3>Browse and compare</h3><p>Look at features, pricing and ratings side by side.</p></div>
            <div className="step"><h3>Request a demo or quote</h3><p>Send one inquiry. The provider replies with details.</p></div>
            <div className="step"><h3>Get it delivered</h3><p>Agree on terms with the provider and start using it.</p></div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta"><div><h2>Sell your software or tech service</h2><p>Reach businesses on NexOra. List your solutions and answer inquiries in one place.</p></div>
            {auth?.role === 'owner' ? <Link className="btn accent" to="/tech/sell" style={{ position: 'relative', zIndex: 1 }}>Open provider dashboard</Link> : <span className="cta-note">Provider tools are for shop owners with Tech access.</span>}</div>
        </div>
      </section>
    </div>
  )
}
