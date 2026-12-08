import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { techApi } from './techApi'
import { when } from './format'
import './tm.css'

const LABEL = { new: 'Waiting for reply', replied: 'Replied', closed: 'Closed' }

// /tech/inquiries : the buyer's requests and the provider replies.
export default function TechInquiries() {
  const { auth } = useAuth()
  const [rows, setRows] = useState(null), [err, setErr] = useState('')
  useEffect(() => { techApi.myInquiries(auth).then(setRows).catch((e) => { setErr(e.message || 'Could not load your inquiries.'); setRows([]) }) }, [auth])
  return (
    <div className="tm container section">
      <h1 className="tm-h1">My inquiries</h1>
      {err && <p className="tm-err" role="alert">{err}</p>}
      {rows === null ? <div className="sk-line" /> : !rows.length ? <div className="tm-empty"><b>No inquiries yet.</b><span>Open a solution and request a demo or quote.</span><Link className="btn dark sm" to="/tech">Browse solutions</Link></div> : (
        <div className="iq-list">
          {rows.map((r) => (
            <article className="iq" key={r.id}>
              <header><div><Link to={`/tech/solution/${r.listingId}`} className="iq-t">{r.listingTitle || 'Solution'}</Link><small>{r.kind === 'quote' ? 'Quote' : 'Demo'} request · {when(r.at)}</small></div><span className={`st ${r.status}`}>{LABEL[r.status] || r.status}</span></header>
              <p className="iq-m">{r.message}</p>
              {r.reply && <div className="iq-r"><b>Provider reply</b><p>{r.reply}</p></div>}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
