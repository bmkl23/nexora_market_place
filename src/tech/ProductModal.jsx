import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { techApi, fdate, num } from './techApi'
import { t, Ico, Pic, useLoad, avatarStyle, initials } from './techUi'

// Popup with everything about one product.
//   mode 'user'  : buyer. Shows top bids, the bid form and where the buyer stands.
//   mode 'owner' : the owner's own product. Shows every bid received.
//   mode 'admin' : read-only view for the admin. `extra` (owner card, buttons) is shown on top.
export default function ProductModal({ p, mode = 'user', onClose, onChanged, extra, who }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = prev }
  }, [onClose])

  const sorted = [...p.bidList].sort((a, b) => b.amount - a.amount)
  const high = p.topBid != null ? Number(p.topBid) : null
  return (
    <div className={t('modal-bg')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={t('modal')} role="dialog" aria-modal="true" aria-label={p.title}>
        <button type="button" className={t('modal-x')} onClick={onClose} aria-label="Close"><Ico name="x" size={18} /></button>
        <Pic p={p} className={t('modal-pic')} />
        <div className={t('modal-body')}>
          <div className={t('ahead')}>
            <h2>{p.title}</h2>
            <span className={t(`pill${p.active ? '' : ' off'}`)}>{p.active ? 'Active' : 'Inactive'}</span>
          </div>
          <div className={t('facts')}>
            {p.at && <span className={t('fact')}><Ico name="clock" size={14} />Listed {fdate(p.at)}</span>}
            <span className={t('fact')}><Ico name="gavel" size={14} /><b>{p.bidCount}</b> {p.bidCount === 1 ? 'bid' : 'bids'}</span>
            {high != null && <span className={t('fact')}><Ico name="star" size={14} />Top bid <b>{num(high)}</b></span>}
            {p.owner && <span className={t('fact')}><Ico name="users" size={14} />{p.owner}</span>}
          </div>
          {extra}
          <h3 className={t('mh')}>About this product</h3>
          <p className={t('copy')} style={{ maxWidth: 'none' }}>{p.description || 'No description was provided.'}</p>
          {p.images.length > 1 && <div className={t('gal')} style={{ margin: '.8rem 0 0' }}>{p.images.map((u) => <img key={u} src={u} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />)}</div>}
          {(p.demo || p.creds) && (<>
            <h3 className={t('mh')}>Try it</h3>
            {p.demo && <a className={t('btn dark sm')} href={p.demo} target="_blank" rel="noopener noreferrer">Open live demo</a>}
            {p.creds && <div className={t('cred')}><small>Test login for the demo</small><code>{p.creds}</code></div>}
          </>)}

          {mode === 'user' ? <UserBid p={p} high={high} sorted={sorted} onChanged={onChanged} /> : (<>
            <h3 className={t('mh')}>Bids received ({sorted.length})</h3>
            {!sorted.length ? <p className={t('copy')}>No bids yet.</p> : (
              <ul className={t('bidlist')}>
                {sorted.map((b, i) => <li key={i}><span>#{i + 1}{i === 0 ? ' · highest' : ''} · bidder {(who && who(b.by)) || `…${(b.by || '------').slice(-6)}`}</span><b>{num(b.amount)}</b></li>)}
              </ul>
            )}
          </>)}
        </div>
      </div>
    </div>
  )
}

function UserBid({ p, high, sorted, onChanged }) {
  const mine = useLoad(() => techApi.myBids().catch(() => []), [])
  const [amount, setAmount] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [done, setDone] = useState(false)
  const min = high != null ? high + 1 : p.price != null ? Number(p.price) : 1
  const own = (mine.data || []).filter((b) => b.productId === p.id)
  const best = own.length ? Math.max(...own.map((b) => Number(b.amount) || 0)) : null
  const leading = best != null && high != null && best >= high
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    const n = Number(amount)
    if (!(n > 0)) return setErr('Enter a bid amount.')
    if (n < min) return setErr(high != null ? `Your bid must be higher than the current highest bid (${num(high)}).` : `The minimum bid is ${num(min)}.`)
    setBusy(true)
    try { await techApi.placeBid(p.id, n); setDone(true); setAmount(''); mine.reload(); onChanged?.() } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }
  return (
    <div className={t('bid-box')}>
      <div className={t('price')}><small>{high != null ? 'highest bid' : p.price != null ? 'starting price' : 'place a bid'}</small><b className={t('pbig')}>{(high ?? p.price) != null ? num(high ?? p.price) : 'Open'}</b></div>
      {best != null && <div className={t(`alert ${leading ? 'good' : 'info'}`)} role="status">{leading ? `You have the highest bid (${num(best)}).` : `Your best bid is ${num(best)}. You have been outbid.`}</div>}
      {done && <div className={t('alert good')} role="status">Bid placed. Follow it under <Link to="/tech/bids" style={{ fontWeight: 700 }}>My bids</Link>.</div>}
      <form className={t('form')} onSubmit={submit}>
        <label>{best != null || done ? 'Raise your bid' : 'Your bid'}<input type="number" min={min} step="any" inputMode="decimal" placeholder={`${num(min)} or more`} value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
        <div className={t('btns')} style={{ justifyContent: 'flex-start' }}>{[min, Math.round(min * 1.05), Math.round(min * 1.1)].filter((v, i, a) => a.indexOf(v) === i).map((v) => <button type="button" key={v} className={t('chip')} onClick={() => setAmount(String(v))}>{num(v)}</button>)}</div>
        {err && <div className={t('alert')} role="alert">{err}</div>}
        <button className={t('btn accent lg block')} disabled={busy}>{busy ? 'Sending…' : 'Place bid'}</button>
      </form>
      {sorted.length > 0 && <><small style={{ color: '#64748b', fontWeight: 600 }}>Top bids</small><ul className={t('bidlist')}>{sorted.slice(0, 3).map((b, i) => <li key={i}><span>#{i + 1}</span><b>{num(b.amount)}</b></li>)}</ul></>}
      <Link className={t('link')} to={`/tech/products/${p.id}`}>Open full page</Link>
    </div>
  )
}
