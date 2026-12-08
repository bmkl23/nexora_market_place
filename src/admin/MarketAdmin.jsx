import { useEffect, useMemo, useRef, useState } from 'react'
import { adminApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import './admin.css'

// ---- reading the API defensively: lists may be plain arrays or grouped ({ confirmed_x: [...], pending_x: [...] }) ----
const oid = (x) => (x && typeof x === 'object' ? x.$oid || '' : x || '')
const collect = (node, group = '', out = []) => {
  if (Array.isArray(node)) node.forEach((x) => { if (x && typeof x === 'object' && !Array.isArray(x)) out.push({ ...x, __group: group }) })
  else if (node && typeof node === 'object') Object.entries(node).forEach(([k, v]) => collect(v, k, out))
  return out
}
const isActive = (o) => {
  const g = String(o.__group || '').toLowerCase()
  let on = /confirmed|active/.test(g) && !/inactive/.test(g)
  for (const k of ['status', 'active', 'is_active', 'isActive']) {
    const v = o[k]
    if (v === true || /^(active|approved|confirmed|true)$/i.test(String(v))) on = true
    if (v === false || /^(inactive|pending|rejected|hidden|deactivated|false)$/i.test(String(v))) return false
  }
  if (/pending|inactive/.test(g)) return false
  return on || (o.status === undefined && o.active === undefined && !g)
}
const scrub = (v) => Array.isArray(v) ? v.map(scrub) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !/pass|hash|token|secret/i.test(k)).map(([k, x]) => [k, scrub(x)])) : v
const base = (o) => ({ id: String(oid(o._id) || oid(o.id) || ''), active: isActive(o), at: o.created_at || o.created || '', raw: scrub(o) })
const MAPS = {
  owners: (o) => ({ ...base(o), title: o.name || o.full_name || o.contact || '', sub: o.contact || o.phone || '', desc: '', facts: [['Phone', o.contact || o.phone_number]], tag: 'owner' }),
  shops: (o) => ({ ...base(o), title: o.name || o.shop_name || 'Shop', sub: o.category || '', desc: o.description || '', tag: o.category,
    facts: [['Owner', o.owner_name || o.owner?.name || o.owner_contact || o.owner?.contact || (typeof o.owner === 'string' ? o.owner : '')], ['Products', Array.isArray(o.products) ? o.products.length : o.product_count]] }),
  products: (o) => ({ ...base(o), title: o.title || o.name || 'Product', sub: [o.code && `Code ${o.code}`, o.category].filter(Boolean).join(' · '), desc: o.description || '', img: (Array.isArray(o.images) ? o.images : []).find((u) => /^https?:\/\//i.test(u)),
    facts: [['Shop', o.shop_name || o.shop?.name], ['Price', o.price]] }),
}
const fdate = (x) => { const d = new Date(x); return x && !isNaN(d) ? d.toLocaleDateString() : '' }
const HUES = [['#6366f1', '#4338ca'], ['#0ea5e9', '#0369a1'], ['#10b981', '#047857'], ['#f59e0b', '#b45309'], ['#ec4899', '#be185d'], ['#8b5cf6', '#6d28d9']]
const hue = (s = '') => HUES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length]
const ini = (s = '') => String(s).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('') || '?'
const has = (it, q) => !q || JSON.stringify([it.title, it.sub, it.desc, it.facts]).toLowerCase().includes(q.toLowerCase())

// GET /admin/products returns every product, tech ones included. Tech products carry demo/test-login/bid fields or a tech category.
const TECH_CATS = ['idea', 'completed solution', 'ongoing solution']
const isTech = (o) => 'demo_url' in o || 'test_user_credentials' in o || Array.isArray(o.bids) || TECH_CATS.includes(String(o.category || '').trim().toLowerCase())
const KEEP = { products: (o) => !isTech(o) }

const TABS = [['owners', 'Owners'], ['shops', 'Shops'], ['products', 'Products']]

function useList(kind) {
  const [s, setS] = useState({ loading: true, data: null, error: '' }), [n, setN] = useState(0)
  useEffect(() => {
    let off = false
    setS((x) => ({ ...x, loading: true, error: '' }))
    adminApi[kind]().then((r) => !off && setS({ loading: false, data: collect(r).filter(KEEP[kind] || (() => true)), error: '' })).catch((e) => !off && setS({ loading: false, data: null, error: e.message || 'Could not load.' }))
    return () => { off = true }
  }, [kind, n])
  return { ...s, reload: () => setN((x) => x + 1) }
}

// Numbers count up when they appear or change.
function CountUp({ to }) {
  const [v, setV] = useState(0), from = useRef(0)
  useEffect(() => {
    const start = from.current, end = Number(to) || 0, t0 = performance.now()
    let raf
    const tick = (now) => { const p = Math.min(1, (now - t0) / 550); setV(Math.round(start + (end - start) * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); else from.current = end }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{v}</>
}

// A card's extra details: every simple field the API sent, minus secrets.
function Details({ raw }) {
  const rows = Object.entries(raw || {}).filter(([k, v]) => !k.startsWith('__') && v !== '' && v != null && typeof v !== 'object').slice(0, 14)
  const lists = Object.entries(raw || {}).filter(([, v]) => Array.isArray(v) && v.length && typeof v[0] !== 'object').slice(0, 3)
  return (
    <dl className="ma-dl">
      {rows.map(([k, v]) => <div key={k}><dt>{k.replace(/_/g, ' ')}</dt><dd>{String(v).length > 120 ? `${String(v).slice(0, 120)}…` : String(v)}</dd></div>)}
      {lists.map(([k, v]) => <div key={k}><dt>{k.replace(/_/g, ' ')}</dt><dd>{v.length} item{v.length === 1 ? '' : 's'}</dd></div>)}
    </dl>
  )
}

// /admin : approve owners, activate shops and products.
export default function MarketAdmin() {
  const { auth } = useAuth()
  const [tab, setTab] = useState('owners'), [filter, setFilter] = useState('pending'), [q, setQ] = useState('')
  const lists = { owners: useList('owners'), shops: useList('shops'), products: useList('products') }
  const [ov, setOv] = useState({}), [busy, setBusy] = useState(''), [toast, setToast] = useState(null), [open, setOpen] = useState(null), [flash, setFlash] = useState('')
  const find = useRef(null)
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3200); return () => clearTimeout(id) }, [toast])
  useEffect(() => { const k = (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName)) { e.preventDefault(); find.current?.focus() } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [])

  const items = (k) => (lists[k].data || []).map((o) => { const m = MAPS[k](o); const key = `${k}:${m.id}`; return { ...m, active: key in ov ? ov[key] : m.active } })
  const counts = Object.fromEntries(TABS.map(([k]) => [k, items(k)]))
  const waiting = (k) => counts[k].filter((i) => !i.active).length

  const cur = lists[tab]
  const rows = useMemo(() => items(tab).filter((i) => (filter === 'all' || (filter === 'active') === i.active) && has(i, q)), [cur.data, tab, filter, q, ov]) // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (i, on) => {
    if (!on && !window.confirm(`Deactivate ${i.title}?`)) return
    setBusy(i.id); setToast(null)
    try {
      await adminApi.setActive(tab, i.id, on); setOv((m) => ({ ...m, [`${tab}:${i.id}`]: on })); cur.reload()
      setFlash(i.id); setTimeout(() => setFlash(''), 1300)
      setToast({ msg: `${i.title} is now ${on ? 'active' : 'inactive'}.` })
    } catch (e) { setToast({ msg: e.message || 'Could not update. Try again.', bad: true }) } finally { setBusy('') }
  }
  const go = (k, f) => { setTab(k); setFilter(f); setQ(''); setOpen(null) }

  return (
    <div className="ma">
      <div className="ma-wrap">
        <h1>Marketplace admin</h1>
        <p className="ma-sub">Signed in as {auth?.contact || auth?.role}. Approve owners and decide which shops and products are live. Press <kbd>/</kbd> to search.</p>

        <div className="ma-stats">
          <button type="button" className="ma-stat" onClick={() => go('owners', 'all')}><b><CountUp to={counts.owners.length} /></b><span>Owners</span></button>
          <button type="button" className={`ma-stat w${waiting('owners') ? ' pulse' : ''}`} onClick={() => go('owners', 'pending')}><b><CountUp to={waiting('owners')} /></b><span>Owners waiting</span></button>
          <button type="button" className="ma-stat g" onClick={() => go('shops', 'active')}><b><CountUp to={counts.shops.filter((i) => i.active).length} /></b><span>Active shops</span></button>
          <button type="button" className="ma-stat" onClick={() => go('products', 'active')}><b><CountUp to={counts.products.filter((i) => i.active).length} /></b><span>Active products</span></button>
        </div>

        <div className="ma-tabs" role="tablist">
          {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => go(k, k === 'owners' ? 'pending' : 'all')}>{l}{waiting(k) > 0 && <i>{waiting(k)} waiting</i>}</button>)}
        </div>

        <div className="ma-bar">
          {[['pending', 'Waiting'], ['active', 'Active'], ['all', 'All']].map(([k, l]) => (
            <button key={k} type="button" className={`ma-chip${filter === k ? ' on' : ''}`} onClick={() => setFilter(k)}>{l}<small>{k === 'all' ? counts[tab].length : counts[tab].filter((i) => (k === 'active') === i.active).length}</small></button>
          ))}
          <label className="ma-find"><input ref={find} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${tab}`} aria-label="Search" /></label>
        </div>

        {cur.loading && !cur.data ? <div className="ma-list">{[0, 1, 2].map((i) => <div key={i} className="ma-skel" />)}</div>
          : cur.error ? <div className="ma-empty"><b>Could not load {tab}.</b><p>{cur.error}</p><button className="ma-btn" onClick={cur.reload}>Try again</button></div>
          : !rows.length ? <div className="ma-empty"><div className="ma-empty-ic">{filter === 'pending' ? '✓' : '∅'}</div><b>{filter === 'pending' && !q ? `Nothing is waiting in ${tab}.` : `No ${tab} found.`}</b>{filter !== 'all' && <p><button className="ma-btn" onClick={() => setFilter('all')}>Show all {tab}</button></p>}</div>
          : (
            <div className="ma-list" key={`${tab}-${filter}`}>
              {rows.map((i, n) => (
                <article className={`ma-card${i.active ? '' : ' off'}${flash === i.id ? ' flash' : ''}${open === i.id ? ' open' : ''}`} key={i.id || i.title} style={{ animationDelay: `${Math.min(n, 8) * 45}ms` }}>
                  <div className="ma-av" style={{ background: `linear-gradient(135deg, ${hue(i.title)[0]}, ${hue(i.title)[1]})` }}>{i.img && <img src={i.img} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />}{ini(i.title)}</div>
                  <div className="ma-main">
                    <div className="ma-head"><h3>{i.title}</h3>{i.tag && <span className="ma-tag">{i.tag}</span>}</div>
                    <p className="ma-line">{[i.sub, i.at && `Added ${fdate(i.at)}`].filter(Boolean).join(' · ')}</p>
                    {i.desc && <p className="ma-desc">{i.desc}</p>}
                    <div className="ma-facts">{i.facts.filter(([, v]) => v !== '' && v != null).map(([l, v]) => <span className="ma-fact" key={l}>{l} <b>{String(v)}</b></span>)}</div>
                    <button type="button" className="ma-more" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? null : i.id)}>{open === i.id ? 'Hide details' : 'Show details'} <span aria-hidden="true">▾</span></button>
                    <div className="ma-collapse"><div><Details raw={i.raw} /></div></div>
                  </div>
                  <div className="ma-side">
                    <span className={`ma-pill${i.active ? '' : tab === 'owners' ? ' w' : ' o'}`}>{i.active ? 'Active' : tab === 'owners' ? 'Waiting' : 'Inactive'}</span>
                    {i.active
                      ? <button className="ma-btn bad" disabled={!i.id || busy === i.id} onClick={() => run(i, false)}>{busy === i.id ? 'Saving…' : 'Deactivate'}</button>
                      : <button className="ma-btn ok" disabled={!i.id || busy === i.id} onClick={() => run(i, true)}>{busy === i.id ? 'Saving…' : tab === 'owners' ? 'Approve' : 'Activate'}</button>}
                  </div>
                </article>
              ))}
            </div>
          )}
        {!cur.loading && cur.data?.some((o) => !oid(o._id) && !oid(o.id)) && (
          <details style={{ marginTop: '1rem' }}><summary style={{ cursor: 'pointer', fontWeight: 600 }}>Some details could not be read. Show raw data</summary>
            <pre style={{ overflow: 'auto', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '.8rem', fontSize: '.8rem' }}>{JSON.stringify(cur.data.slice(0, 2).map(scrub), null, 2)}</pre></details>
        )}
      </div>
      {toast && <div className={`ma-toast${toast.bad ? ' bad' : ''}`} role="status">{toast.msg}</div>}
    </div>
  )
}
