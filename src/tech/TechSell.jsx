import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { techApi, CATEGORIES, PRICE_UNITS } from './techApi'
import { money, when } from './format'
import './tm.css'

const BLANK = { title: '', category: 'sw', desc: '', price: '', per: 'per month', tags: '', features: '' }

function Composer({ auth, onDone, onCancel }) {
  const [f, setF] = useState(BLANK), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    const price = Number(f.price)
    if (f.title.trim().length < 3) return setErr('Give your solution a name.')
    if (f.desc.trim().length < 10) return setErr('Add a short description (at least 10 characters).')
    if (f.price !== '' && (!Number.isFinite(price) || price < 0)) return setErr('Price must be a positive number.')
    setBusy(true)
    try {
      await techApi.addListing(auth, { title: f.title.trim(), category: f.category, desc: f.desc.trim(), price: price || 0, per: f.per,
        tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean), features: f.features.split('\n').map((t) => t.trim()).filter(Boolean) })
      onDone()
    } catch (ex) { setErr(ex.message || 'Could not save.') } finally { setBusy(false) }
  }
  return (
    <form className="sell-form" onSubmit={submit}>
      <h2>New solution</h2>
      <div className="two">
        <div><label className="f-l" htmlFor="sl-t">Name</label><input id="sl-t" className="f-i" value={f.title} onChange={set('title')} required /></div>
        <div><label className="f-l" htmlFor="sl-c">Category</label><select id="sl-c" className="f-i" value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select></div>
      </div>
      <label className="f-l" htmlFor="sl-d">Short description</label>
      <textarea id="sl-d" className="f-i" rows={3} value={f.desc} onChange={set('desc')} required />
      <div className="two">
        <div><label className="f-l" htmlFor="sl-p">Price (LKR), leave empty for “ask for a quote”</label><input id="sl-p" className="f-i" type="number" min="0" step="any" value={f.price} onChange={set('price')} /></div>
        <div><label className="f-l" htmlFor="sl-u">Billing</label><select id="sl-u" className="f-i" value={f.per} onChange={set('per')}>{PRICE_UNITS.map((u) => <option key={u}>{u}</option>)}</select></div>
      </div>
      <label className="f-l" htmlFor="sl-g">Tags (separate with commas)</label>
      <input id="sl-g" className="f-i" value={f.tags} onChange={set('tags')} placeholder="Subscription, Free demo" />
      <label className="f-l" htmlFor="sl-f">What the buyer gets (one per line)</label>
      <textarea id="sl-f" className="f-i" rows={3} value={f.features} onChange={set('features')} />
      {err && <p className="tm-err" role="alert">{err}</p>}
      <div className="row-end"><button type="button" className="btn" onClick={onCancel}>Cancel</button><button className="btn dark" disabled={busy}>{busy ? 'Saving…' : 'Publish solution'}</button></div>
    </form>
  )
}

function Inquiry({ r, onSaved }) {
  const [text, setText] = useState(r.reply || ''), [busy, setBusy] = useState(false)
  const save = async (status) => { setBusy(true); try { await techApi.reply(r.id, { reply: text.trim(), status }); onSaved() } finally { setBusy(false) } }
  return (
    <article className="iq">
      <header><div><b className="iq-t">{r.buyerName || r.buyer}</b><small>{r.kind === 'quote' ? 'Quote' : 'Demo'} for {r.listingTitle} · {r.buyer} · {when(r.at)}</small></div><span className={`st ${r.status}`}>{r.status === 'new' ? 'New' : r.status === 'replied' ? 'Replied' : 'Closed'}</span></header>
      <p className="iq-m">{r.message}</p>
      {r.status !== 'closed' && <>
        <label className="f-l" htmlFor={`rp-${r.id}`}>Your reply</label>
        <textarea id={`rp-${r.id}`} className="f-i" rows={2} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="row-end"><button className="btn sm" disabled={busy} onClick={() => save('closed')}>Close</button><button className="btn dark sm" disabled={busy || text.trim().length < 2} onClick={() => save('replied')}>Send reply</button></div>
      </>}
      {r.status === 'closed' && r.reply && <div className="iq-r"><b>Your reply</b><p>{r.reply}</p></div>}
    </article>
  )
}

// /tech/sell : provider dashboard (shop owners with Tech access).
export default function TechSell() {
  const { auth } = useAuth()
  const [tab, setTab] = useState('solutions'), [mine, setMine] = useState(null), [inq, setInq] = useState(null), [adding, setAdding] = useState(false), [err, setErr] = useState('')
  const load = useCallback(() => {
    setErr('')
    techApi.mine(auth).then(setMine).catch((e) => { setErr(e.message || 'Could not load your solutions.'); setMine([]) })
    techApi.received(auth).then(setInq).catch(() => setInq([]))
  }, [auth])
  useEffect(() => { load() }, [load])
  const toggle = async (l) => { try { await techApi.setActive(l.id, !l.active); load() } catch (e) { setErr(e.message) } }

  if (auth?.role !== 'owner') return <div className="tm container section"><div className="tm-empty"><b>Provider tools are for shop owners.</b><span>Log in with an owner account that has Tech access.</span><Link className="btn dark sm" to="/tech">Back to browse</Link></div></div>
  const fresh = (inq || []).filter((i) => i.status === 'new').length
  return (
    <div className="tm container section">
      <div className="sell-head"><h1 className="tm-h1">Provider dashboard</h1>{tab === 'solutions' && !adding && <button className="btn dark" onClick={() => setAdding(true)}>+ Add solution</button>}</div>
      <div className="tm-tabs sub" role="tablist">
        <button role="tab" aria-selected={tab === 'solutions'} className={tab === 'solutions' ? 'on' : ''} onClick={() => setTab('solutions')}>My solutions{mine ? ` (${mine.length})` : ''}</button>
        <button role="tab" aria-selected={tab === 'inquiries'} className={tab === 'inquiries' ? 'on' : ''} onClick={() => setTab('inquiries')}>Inquiries{fresh ? ` (${fresh} new)` : ''}</button>
      </div>
      {err && <p className="tm-err" role="alert">{err}</p>}
      {tab === 'solutions' && (adding ? <Composer auth={auth} onCancel={() => setAdding(false)} onDone={() => { setAdding(false); load() }} />
        : mine === null ? <div className="sk-line" /> : !mine.length ? <div className="tm-empty"><b>You have no solutions listed.</b><span>Add your first software or service so buyers can find it.</span></div> : (
          <div className="sell-list">
            {mine.map((l) => (
              <div className={`sell-row ${l.active ? '' : 'off'}`} key={l.id}>
                <div><Link to={`/tech/solution/${l.id}`} className="iq-t">{l.title}</Link><small>{CATEGORIES.find((c) => c.key === l.category)?.label} · {money(l.price)} {l.price ? l.per : ''}</small></div>
                <span className={`st ${l.active ? 'replied' : 'closed'}`}>{l.active ? 'Live' : 'Hidden'}</span>
                <button className="btn sm" onClick={() => toggle(l)}>{l.active ? 'Hide' : 'Show'}</button>
              </div>
            ))}
          </div>
        ))}
      {tab === 'inquiries' && (inq === null ? <div className="sk-line" /> : !inq.length ? <div className="tm-empty"><b>No inquiries yet.</b><span>Requests from buyers will show up here.</span></div> : <div className="iq-list">{inq.map((r) => <Inquiry key={r.id + r.status} r={r} onSaved={load} />)}</div>)}
    </div>
  )
}
