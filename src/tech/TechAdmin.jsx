import { useEffect, useMemo, useState } from 'react'
import { techApi, fdate, num } from './techApi'
import ProductModal from './ProductModal'
import { ProductArt } from './art'
import { t, Ico, CountUp, useLoad, avatarStyle, initials, toneOf, iconFor } from './techUi'

const MEMBER_FILTERS = [['pending', 'Waiting'], ['active', 'Active'], ['all', 'All']]
const PRODUCT_FILTERS = [['all', 'All'], ['active', 'Active'], ['inactive', 'Inactive']]
const has = (o, q) => !q || Object.values(o).join(' ').toLowerCase().includes(q.toLowerCase())

const Pill = ({ on, off = 'Waiting' }) => <span className={t(`pill${on ? '' : off === 'Inactive' ? ' off' : ' wait'}`)}>{on ? 'Active' : off}</span>
const Fact = ({ icon, children }) => <span className={t('fact')}><Ico name={icon} size={14} />{children}</span>
const Failed = ({ s }) => <div className={t('empty')}><b>Could not load.</b><p>{s.error}</p><button className={t('btn dark sm')} onClick={s.reload}>Try again</button></div>
const Skeleton = () => <div className={t('acards')}>{[0, 1, 2].map((i) => <div key={i} className="tg-skel" style={{ height: 110, borderRadius: 18 }} />)}</div>

function Search({ value, onChange, placeholder }) {
  return <label className={t('find')}><Ico name="search" size={16} /><input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} /></label>
}

// Long descriptions are cut to two lines until the admin asks for more.
function Desc({ text }) {
  const [open, setOpen] = useState(false)
  if (!text) return null
  return <><p className={t(`adesc${open ? ' open' : ''}`)}>{text}</p>{text.length > 140 && <button type="button" className={t('more')} onClick={() => setOpen((x) => !x)}>{open ? 'Show less' : 'Read more'}</button>}</>
}

// /tech/admin : approve or deactivate tech members, and activate or deactivate their products.
export default function TechAdmin() {
  const [tab, setTab] = useState('users')
  const [uf, setUf] = useState('pending'), [pf, setPf] = useState('all'), [q, setQ] = useState('')
  const users = useLoad(() => techApi.adminUsers(), [])
  const products = useLoad(() => techApi.adminProducts(), [])
  const owners = useLoad(() => techApi.adminOwners(), [])
  const [oov, setOov] = useState({})
  useEffect(() => setOov({}), [owners.data])
  const [busy, setBusy] = useState(''), [toast, setToast] = useState(null), [view, setView] = useState(null), [flash, setFlash] = useState('')
  const [uov, setUov] = useState({}), [pov, setPov] = useState({}) // instant on/off while the list reloads
  useEffect(() => setUov({}), [users.data])
  useEffect(() => setPov({}), [products.data])
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3200); return () => clearTimeout(id) }, [toast])

  const allUsers = useMemo(() => (users.data || []).map((u) => ({ ...u, active: u.id in uov ? uov[u.id] : u.active })), [users.data, uov])
  const allOwners = useMemo(() => (owners.data || []).map((u) => ({ ...u, active: u.id in oov ? oov[u.id] : u.active })), [owners.data, oov])
  const allProducts = useMemo(() => (products.data || []).map((p) => ({ ...p, active: p.id in pov ? pov[p.id] : p.active })), [products.data, pov])
  const byRef = useMemo(() => { const m = new Map(); allUsers.forEach((u) => u.refs.forEach((r) => m.set(r, u))); return m }, [allUsers])
  const countBy = useMemo(() => { const m = {}; allProducts.forEach((p) => { m[p.ownerId] = (m[p.ownerId] || 0) + 1 }); return m }, [allProducts])

  const waiting = allUsers.filter((u) => !u.active).length
  const activeProducts = allProducts.filter((p) => p.active).length

  const isOwners = tab === 'owners'
  const source = isOwners ? allOwners : allUsers, src = isOwners ? owners : users
  const users$ = useMemo(() => source.filter((u) => (uf === 'all' || (uf === 'active') === u.active) && has({ a: u.contact, b: u.name, c: u.profession, d: u.nic, e: u.description }, q)), [source, uf, q])
  const products$ = useMemo(() => allProducts.filter((p) => (pf === 'all' || (pf === 'active') === p.active)
    && has({ a: p.title, b: p.category, c: p.description, d: p.owner, e: byRef.get(p.ownerId)?.contact, f: byRef.get(p.ownerId)?.name }, q)), [allProducts, pf, q, byRef])

  const run = async (kind, item, on) => {
    const label = kind !== 'product' ? (item.contact || item.name || 'this member') : item.title
    if (!on && !window.confirm(kind !== 'product' ? `Deactivate ${label}? They will not be able to log in.` : `Deactivate "${label}"? Buyers will no longer see it.`)) return
    setBusy(item.id); setToast(null)
    try {
      if (kind === 'owner') { await techApi.setOwnerActive(item.id, on); setOov((m) => ({ ...m, [item.id]: on })); owners.reload() }
      else if (kind === 'user') { await techApi.setUserActive(item.id, on); setUov((m) => ({ ...m, [item.id]: on })); users.reload() }
      else { await techApi.setProductActive(item.id, on); setPov((m) => ({ ...m, [item.id]: on })); products.reload() }
      setFlash(item.id); setTimeout(() => setFlash(''), 1300)
      setToast({ msg: `${label} is now ${on ? 'active' : 'inactive'}.` })
    } catch (e) { setToast({ msg: e.message || 'Could not update. Try again.', bad: true }) } finally { setBusy('') }
  }

  const switchTab = (k) => { setTab(k); setQ('') }

  return (
    <div className={t('page')}>
      <div className={t('wrap')}>
        <div className={t('page-head')}><div><h1>Tech approvals</h1><p>Approve new members and decide which products are visible to buyers.</p></div></div>

        <div className={t('stat-row')}>
          <button type="button" className={t('stat')} onClick={() => { switchTab('users'); setUf('all') }}><span className={t('sic')}><Ico name="users" size={20} /></span><div><b><CountUp to={allUsers.length} /></b><span>Members · {allUsers.filter((u) => /owner/i.test(u.role)).length} owners, {allUsers.filter((u) => !/owner/i.test(u.role)).length} users</span></div></button>
          <button type="button" className={t(`stat s-warn${waiting ? ' pulse' : ''}`)} onClick={() => { switchTab('users'); setUf('pending') }}><span className={t('sic')}><Ico name="clock" size={20} /></span><div><b><CountUp to={waiting} /></b><span>Waiting for approval</span></div></button>
          <button type="button" className={t('stat s-ok')} onClick={() => { switchTab('products'); setPf('active') }}><span className={t('sic')}><Ico name="box" size={20} /></span><div><b><CountUp to={activeProducts} /></b><span>Active products</span></div></button>
          <button type="button" className={t('stat s-bad')} onClick={() => { switchTab('products'); setPf('inactive') }}><span className={t('sic')}><Ico name="x" size={20} /></span><div><b><CountUp to={allProducts.length - activeProducts} /></b><span>Inactive products</span></div></button>
        </div>

        <div className={t('tabs')} role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'users'} className={t(tab === 'users' ? 'on' : '')} onClick={() => switchTab('users')}>Members{waiting > 0 && <span className={t('count')}>{waiting} waiting</span>}</button>
          <button type="button" role="tab" aria-selected={tab === 'owners'} className={t(tab === 'owners' ? 'on' : '')} onClick={() => switchTab('owners')}>Owners</button>
          <button type="button" role="tab" aria-selected={tab === 'products'} className={t(tab === 'products' ? 'on' : '')} onClick={() => switchTab('products')}>Products</button>
        </div>

        {(tab === 'users' || tab === 'owners') && (<>
          <div className={t('toolbar')}>
            <div className={t('filters')}>{MEMBER_FILTERS.map(([k, l]) => <button key={k} type="button" className={t(`chip${uf === k ? ' on' : ''}`)} onClick={() => setUf(k)}>{l}<span className={t('n')}>{k === 'all' ? source.length : source.filter((u) => (k === 'active') === u.active).length}</span></button>)}</div>
            <Search value={q} onChange={setQ} placeholder="Search name, phone, profession" />
          </div>
          {src.loading && !src.data ? <Skeleton /> : src.error ? <Failed s={src} />
            : !users$.length ? <div className={t('empty')}><b>{uf === 'pending' && !q ? (isOwners ? 'No owners are waiting for approval.' : 'Nobody is waiting for approval.') : (isOwners ? 'No owners found.' : 'No members found.')}</b></div> : (
              <div className={t('acards')}>
                {users$.map((u) => {
                  const name = u.name || u.contact || u.id, mine = u.refs.reduce((n, r) => n + (countBy[r] || 0), 0), links = [['LinkedIn', u.linkedin], ['GitHub', u.github], ['Facebook', u.facebook]].filter(([, h]) => h)
                  const working = busy !== '' && busy === u.id
                  return (
                    <article className={t(`acard${u.active ? '' : ' off'}${flash === u.id ? ' flash' : ''}`)} key={u.id || u.contact}>
                      <div className={t('aav')} style={avatarStyle(name)}>{initials(name)}</div>
                      <div>
                        <div className={t('ahead')}><h3>{name}</h3>{u.role && <span className={t('role')}>{u.role}</span>}</div>
                        <p className={t('asub')}>{[u.profession, u.at && `Registered ${fdate(u.at)}`].filter(Boolean).join(' · ') || 'No profile details'}</p>
                        <div className={t('facts')}>
                          {u.contact && <Fact icon="phone"><b>{u.contact}</b></Fact>}
                          {u.nic && <Fact icon="shield">NIC <b>{u.nic}</b></Fact>}
                          <Fact icon="box"><b>{mine}</b> {mine === 1 ? 'product' : 'products'}</Fact>
                          {links.map(([l, h]) => <Fact key={l} icon="link"><a href={h} target="_blank" rel="noopener noreferrer">{l}</a></Fact>)}
                        </div>
                        <Desc text={u.description} />
                      </div>
                      <div className={t('aside')}>
                        <Pill on={u.active} />
                        <div className={t('btns')}>
                          {u.active
                            ? <button className={t('btn danger sm')} disabled={!u.id || working} onClick={() => run(isOwners ? 'owner' : 'user', u, false)}>{working ? 'Saving…' : 'Deactivate'}</button>
                            : <button className={t('btn ok-btn sm')} disabled={!u.id || working} onClick={() => run(isOwners ? 'owner' : 'user', u, true)}>{working ? 'Approving…' : 'Approve'}</button>}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          {users.data?.some((u) => !u.contact || !u.id) && (
            <details style={{ marginTop: '1rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Some details could not be read. Show raw data</summary>
              <pre style={{ overflow: 'auto', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '.8rem', fontSize: '.8rem' }}>{JSON.stringify(users.data.slice(0, 2).map((u) => u.raw), null, 2)}</pre>
            </details>
          )}
        </>)}

        {tab === 'products' && (<>
          <div className={t('toolbar')}>
            <div className={t('filters')}>{PRODUCT_FILTERS.map(([k, l]) => <button key={k} type="button" className={t(`chip${pf === k ? ' on' : ''}`)} onClick={() => setPf(k)}>{l}<span className={t('n')}>{k === 'all' ? allProducts.length : allProducts.filter((p) => (k === 'active') === p.active).length}</span></button>)}</div>
            <Search value={q} onChange={setQ} placeholder="Search product, category, owner" />
          </div>
          {products.loading && !products.data ? <Skeleton /> : products.error ? <Failed s={products} />
            : !products$.length ? <div className={t('empty')}><b>{allProducts.length ? 'No products match.' : 'No tech products yet.'}</b></div> : (
              <div className={t('acards')}>
                {products$.map((p) => {
                  const o = byRef.get(p.ownerId), ownerName = o?.name || o?.contact || p.owner
                  const working = busy !== '' && busy === p.id
                  return (
                    <article className={t(`acard${p.active ? '' : ' off'}${flash === p.id ? ' flash' : ''}`)} key={p.id || p.title}>
                      <div className={t(`athumb ${toneOf(p.id || p.title)}`)}>
                        <ProductArt seed={p.id || p.title} category={p.category} />
                        {p.images[0] ? <img src={p.images[0]} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none' }} /> : null}
                      </div>
                      <div>
                        <div className={t('ahead')}><h3>{p.title}</h3>{p.category && <span className={t('cat-tag')}>{p.category}</span>}</div>
                        <p className={t('asub')}>{[p.at && `Listed ${fdate(p.at)}`, p.id && `ID …${p.id.slice(-6)}`].filter(Boolean).join(' · ')}</p>
                        {(ownerName || p.ownerId) && (
                          <div className={t('owner-line')}>
                            <span className={t('oav')} style={avatarStyle(ownerName || p.ownerId)}>{initials(ownerName || '?')}</span>
                            <div><b>{ownerName || 'Unknown owner'}</b>{o?.name && o?.contact ? <span> · {o.contact}</span> : null}{o?.profession ? <span> · {o.profession}</span> : null}</div>
                          </div>
                        )}
                        <Desc text={p.description} />
                        <div className={t('facts')}>
                          <Fact icon="gavel"><b>{p.bidCount}</b> {p.bidCount === 1 ? 'bid' : 'bids'}</Fact>
                          {p.topBid != null && <Fact icon="star">Top bid <b>{num(p.topBid)}</b></Fact>}
                          {p.images.length > 0 && <Fact icon="box"><b>{p.images.length}</b> {p.images.length === 1 ? 'image' : 'images'}</Fact>}
                          {p.demo && <Fact icon="link"><a href={p.demo} target="_blank" rel="noopener noreferrer">Live demo</a></Fact>}
                          {p.creds && <Fact icon="lock">{p.creds}</Fact>}
                        </div>
                      </div>
                      <div className={t('aside')}>
                        <Pill on={p.active} off="Inactive" />
                        <div className={t('btns')}>
                          <button className={t('btn sm')} onClick={() => setView(p)}>View details</button>
                          {p.active
                            ? <button className={t('btn danger sm')} disabled={!p.id || working} onClick={() => run('product', p, false)}>{working ? 'Saving…' : 'Deactivate'}</button>
                            : <button className={t('btn ok-btn sm')} disabled={!p.id || working} onClick={() => run('product', p, true)}>{working ? 'Saving…' : 'Activate'}</button>}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
        </>)}
      </div>
      {view && (() => { const p = allProducts.find((x) => x.id === view.id) || view, o = byRef.get(p.ownerId); return <ProductModal p={p} mode="admin" onClose={() => setView(null)} who={(id) => { const b = byRef.get(id); return b ? (b.name || b.contact) : '' }} extra={o && <div className={t('owner-line')}><span className={t('oav')} style={avatarStyle(o.name || o.contact)}>{initials(o.name || o.contact)}</span><div><b>{o.name || o.contact}</b>{o.name && o.contact ? <span> · {o.contact}</span> : null}{o.profession ? <span> · {o.profession}</span> : null}</div></div>} /> })()}
      {toast && <div className={t(`toast${toast.bad ? ' bad' : ''}`)} role="status">{toast.msg}</div>}
    </div>
  )
}
