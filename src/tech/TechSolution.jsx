import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { techApi, CATEGORIES } from './techApi'
import { Ic, Verified, Star } from './icons'
import { money } from './format'
import './tm.css'

// /tech/solution/:id : details and the demo / quote request form.
export default function TechSolution() {
  const { id } = useParams()
  const { auth } = useAuth()
  const [s, setS] = useState(null), [err, setErr] = useState('')
  const [f, setF] = useState({ kind: 'demo', name: '', message: '' })
  const [busy, setBusy] = useState(false), [sent, setSent] = useState(false), [ferr, setFerr] = useState('')

  useEffect(() => { setS(null); techApi.listing(id).then(setS).catch((e) => setErr(e.message || 'Could not load this solution.')) }, [id])
  const submit = async (e) => {
    e.preventDefault(); setFerr('')
    if (f.message.trim().length < 10) return setFerr('Please tell the provider a little more (at least 10 characters).')
    setBusy(true)
    try { await techApi.sendInquiry(auth, { listingId: s.id, kind: f.kind, name: f.name.trim(), message: f.message.trim() }); setSent(true) }
    catch (ex) { setFerr(ex.message || 'Could not send your request.') } finally { setBusy(false) }
  }

  if (err) return <div className="tm container section"><div className="tm-empty"><b>{err}</b><Link className="link" to="/tech">Back to Tech Marketplace</Link></div></div>
  if (!s) return <div className="tm container section"><div className="item sk-detail" /></div>
  const mine = s.providerId === auth?.contact
  return (
    <div className="tm container section">
      <Link className="link tm-back" to="/tech">← All solutions</Link>
      <div className="detail">
        <div>
          <div className={`thumb big ${s.thumb}`}><span className="badge">{CATEGORIES.find((c) => c.key === s.category)?.label}</span><Ic n={s.category} s={72} /></div>
          <div className="prov" style={{ marginTop: '1.2rem' }}><Verified /><span>{s.provider}</span></div>
          <h1 className="d-title">{s.title}</h1>
          <div className="tags">{s.tags.map((t) => <span key={t} className={/free/i.test(t) ? 'g' : ''}>{t}</span>)}</div>
          <p className="d-desc">{s.desc}</p>
          {!!s.features.length && <><h2 className="d-h">What you get</h2><ul className="d-list">{s.features.map((x) => <li key={x}>{x}</li>)}</ul></>}
        </div>
        <aside className="buy" aria-label="Request this solution">
          <div className="price"><small>{s.per}</small><b>{money(s.price)}</b></div>
          {s.rating > 0 && <div className="rate"><Star />{s.rating.toFixed(1)}</div>}
          {mine ? <p className="buy-note">This is your own listing. <Link className="link" to="/tech/sell">Manage it</Link></p>
            : sent ? <div className="buy-ok" role="status"><b>Request sent</b><span>{s.provider} will reply soon. You can follow it in <Link className="link" to="/tech/inquiries">My inquiries</Link>.</span></div>
            : (
              <form onSubmit={submit}>
                <div className="seg" role="radiogroup" aria-label="Request type">
                  {[['demo', 'Request a demo'], ['quote', 'Get a quote']].map(([k, l]) => <label key={k} className={f.kind === k ? 'on' : ''}><input type="radio" name="kind" checked={f.kind === k} onChange={() => setF({ ...f, kind: k })} />{l}</label>)}
                </div>
                <label className="f-l" htmlFor="tn">Your name</label>
                <input id="tn" className="f-i" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required autoComplete="name" />
                <label className="f-l" htmlFor="tm">What do you need?</label>
                <textarea id="tm" className="f-i" rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Tell the provider about your business and what you want to achieve." required />
                {ferr && <p className="tm-err" role="alert">{ferr}</p>}
                <button className="btn dark" disabled={busy}>{busy ? 'Sending…' : f.kind === 'demo' ? 'Request demo' : 'Request quote'}</button>
                <p className="buy-note">Your phone number ({auth?.contact}) is shared with the provider.</p>
              </form>
            )}
        </aside>
      </div>
    </div>
  )
}
