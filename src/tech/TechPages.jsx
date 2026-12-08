import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { techApi, fdate, num } from './techApi'
import { t, Ico, iconFor, Pic, useLoad, LoadState, ProductBrowser, avatarStyle, initials } from './techUi'

const Failed = ({ s }) => <div className={t('empty')}><b>Could not load.</b><p>{s.error}</p><button className={t('btn dark sm')} onClick={s.reload}>Try again</button></div>

// /tech/products : everything, with search (?q=) and category (?cat=) from the URL.
export function TechProducts() {
  const [sp] = useSearchParams()
  const q = sp.get('q') || '', cat = sp.get('cat') || 'all'
  const s = useLoad(() => techApi.browse(), [])
  return (
    <div className={t('page')}>
      <div className={t('wrap')}>
        <div className={t('page-head')}>
          <div><h1>{q ? `Results for “${q}”` : 'All products'}</h1><p>Software and technical solutions from approved owners.</p></div>
          <Link className={t('btn sm')} to="/tech">Back to Tech home</Link>
        </div>
        <LoadState s={s}><ProductBrowser products={s.data?.products || []} categories={s.data?.categories || []} q={q} cat={cat} onChanged={s.reload} /></LoadState>
      </div>
    </div>
  )
}

// /tech/products/:id : details, demo, and the bid form.
export function TechProduct() {
  const { id } = useParams()
  const s = useLoad(() => techApi.userProducts(), [])
  const mine = useLoad(() => techApi.myBids().catch(() => []), [])
  const [amount, setAmount] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [done, setDone] = useState(false)
  const p = s.data?.find((x) => x.id === id)

  if (s.loading || s.error) return <div className={t('page')}><div className={t('wrap')}>{s.loading ? <div className="tg-skel" style={{ height: 260, borderRadius: 20 }} /> : <Failed s={s} />}</div></div>
  if (!p) return <div className={t('page')}><div className={t('wrap')}><div className={t('empty')}><b>Product not found.</b><p><Link className={t('link')} to="/tech/products">Browse all products</Link></p></div></div></div>

  const high = p.topBid != null ? Number(p.topBid) : null
  const min = high != null ? high + 1 : p.price != null ? Number(p.price) : 1
  const bid = async (e) => {
    e.preventDefault(); setErr('')
    const n = Number(amount)
    if (!(n > 0)) return setErr('Enter a bid amount.')
    if (n < min) return setErr(high != null ? `Your bid must be higher than the current highest bid (${num(high)}).` : `The minimum bid is ${num(min)}.`)
    setBusy(true)
    try { await techApi.placeBid(p.id, n); setDone(true); setAmount(''); s.reload(); mine.reload() } catch (ex) { setErr(ex.message) } finally { setBusy(false) }
  }
  const top = [...p.bidList].sort((a, b) => b.amount - a.amount).slice(0, 3)
  const myOnThis = (mine.data || []).filter((b) => b.productId === p.id)
  const myBest = myOnThis.length ? Math.max(...myOnThis.map((b) => Number(b.amount) || 0)) : null
  const leading = myBest != null && high != null && myBest >= high
  return (
    <div className={t('page')}>
      <div className={t('wrap')}>
        <p className={t('crumb')}><Link to="/tech">Tech Marketplace</Link> / <Link to="/tech/products">Products</Link> / {p.title}</p>
        <div className={t('dgrid')}>
          <div>
            <Pic p={p} className={t('dthumb')} />
            {p.images.length > 1 && <div className={t('gal')}>{p.images.slice(1, 5).map((u) => <img key={u} src={u} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} />)}</div>}
            <h1 className={t('dtitle')}>{p.title}</h1>
            <div className={t('facts')}>
              {p.category && <span className={t('fact')}><Ico name={iconFor(p.category)} size={14} /><b>{p.category}</b></span>}
              {p.at && <span className={t('fact')}><Ico name="clock" size={14} />Listed {fdate(p.at)}</span>}
              <span className={t('fact')}><Ico name="gavel" size={14} /><b>{p.bidCount}</b> {p.bidCount === 1 ? 'bid' : 'bids'}</span>
            </div>

            <div className={t('card-box')}>
              <h2>About this product</h2>
              <p className={t('copy')}>{p.description || 'No description was provided.'}</p>
            </div>
            {p.owner && (
              <div className={t('card-box')}>
                <h2>Listed by</h2>
                <div className={t('seller')}><span className={t('aav')} style={avatarStyle(p.owner)}>{initials(p.owner)}</span><div><b>{p.owner}</b><small>Approved tech owner</small></div></div>
              </div>
            )}
            {(p.demo || p.creds) && (
              <div className={t('card-box')}>
                <h2>Try it</h2>
                {p.demo && <p style={{ margin: '0 0 .6rem' }}><a className={t('btn dark sm')} href={p.demo} target="_blank" rel="noopener noreferrer">Open live demo</a></p>}
                {p.creds && <div className={t('cred')} style={{ marginTop: 0 }}><small>Test login for the demo</small><code>{p.creds}</code></div>}
              </div>
            )}
          </div>

          <aside className={t('panel')}>
            <div className={t('price')}><small>{p.topBid != null ? 'highest bid' : p.price != null ? 'starting price' : 'place a bid'}</small><b className={t('pbig')}>{(p.topBid ?? p.price) != null ? num(p.topBid ?? p.price) : 'Open'}</b></div>
            {myBest != null && <div className={t(`alert ${leading ? 'good' : 'info'}`)} role="status">{leading ? `You have the highest bid (${num(myBest)}).` : `Your best bid is ${num(myBest)}. You have been outbid.`}</div>}
            {top.length > 0 && <><small style={{ color: '#64748b', fontWeight: 600 }}>Top bids</small><ul className={t('bidlist')}>{top.map((b, i) => <li key={i}><span>#{i + 1}</span><b>{num(b.amount)}</b></li>)}</ul></>}
            {done && <div className={t('ok')} role="status"><b>Bid placed.</b><p>Follow it under My bids.</p><Link className={t('btn dark sm')} to="/tech/bids">View my bids</Link></div>}
            <form className={t('form')} onSubmit={bid}>
              <label>{done ? 'Raise your bid' : 'Your bid'}<input type="number" min={min} step="any" inputMode="decimal" placeholder={`${num(min)} or more`} value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
              <div className={t('btns')} style={{ justifyContent: 'flex-start' }}>{[min, Math.round(min * 1.05), Math.round(min * 1.1)].filter((v, i, a) => a.indexOf(v) === i).map((v) => <button type="button" key={v} className={t('chip')} onClick={() => setAmount(String(v))}>{num(v)}</button>)}</div>
              {err && <div className={t('alert')} role="alert">{err}</div>}
              <button className={t('btn accent lg block')} disabled={busy}>{busy ? 'Sending…' : 'Place bid'}</button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  )
}

// /tech/bids : the bids this user has placed, with where each one stands.
export function TechBids() {
  const s = useLoad(async () => {
    const [bids, prods] = await Promise.all([techApi.myBids(), techApi.userProducts().catch(() => [])])
    const byId = Object.fromEntries(prods.map((p) => [p.id, p])) // a bid only carries the product id
    return bids.map((b) => { const p = byId[b.productId]; return { ...b, product: p, title: b.title || p?.title || '' } })
  }, [])
  const rows = s.data || []
  const leadingCount = rows.filter((b) => b.product?.topBid != null && Number(b.amount) >= Number(b.product.topBid)).length
  return (
    <div className={t('page')}>
      <div className={t('wrap')}>
        <div className={t('page-head')}><div><h1>My bids</h1><p>Bids you have placed and where they stand.</p></div><Link className={t('btn sm')} to="/tech/products">Browse products</Link></div>
        {s.loading ? <div className="tg-skel" style={{ height: 80, borderRadius: 16 }} /> : s.error ? <Failed s={s} />
          : !rows.length ? <div className={t('empty')}><b>No bids yet.</b><p>Open a product and place a bid to see it here.</p></div> : (<>
            <div className={t('stat-row')} style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
              <div className={t('stat')}><span className={t('sic')}><Ico name="gavel" size={20} /></span><div><b>{rows.length}</b><span>Bids placed</span></div></div>
              <div className={t('stat s-ok')}><span className={t('sic')}><Ico name="star" size={20} /></span><div><b>{leadingCount}</b><span>Leading</span></div></div>
              <div className={t('stat s-warn')}><span className={t('sic')}><Ico name="clock" size={20} /></span><div><b>{rows.length - leadingCount}</b><span>Outbid or pending</span></div></div>
            </div>
            <div className={t('qlist')}>
              {rows.map((b) => {
                const name = b.title || `Product ${b.productId.slice(-6)}`, top = b.product?.topBid
                const lead = top != null && Number(b.amount) >= Number(top)
                return (
                  <div className={t('qrow')} key={b.id}>
                    <div className={t('seller')}>
                      <span className={t('aav')} style={avatarStyle(name)}>{initials(name)}</span>
                      <div>
                        <b>{b.productId ? <Link to={`/tech/products/${b.productId}`}>{name}</Link> : name}</b>
                        <small>Your bid <b style={{ color: '#0f172a' }}>{b.amount !== '' ? num(b.amount) : '–'}</b>{top != null ? ` · Highest ${num(top)}` : ''}{b.at ? ` · ${fdate(b.at)}` : ''}</small>
                      </div>
                    </div>
                    {top != null ? <span className={t(`pill${lead ? '' : ' wait'}`)}>{lead ? 'Highest bid' : 'Outbid'}</span> : b.status && <span className={t('qstat')}>{b.status}</span>}
                  </div>
                )
              })}
            </div>
          </>)}
      </div>
    </div>
  )
}
export { Ico, iconFor }
