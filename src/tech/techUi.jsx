import { useEffect, useMemo, useRef, useState } from 'react'
import { ProductArt } from './art'
import PLINTH from './assets/tech-plinth.jpg'
import DESK from './assets/tech-desk.jpg'
import { Link } from 'react-router-dom'
import { num, fdate } from './techApi'
import ProductModal from './ProductModal'

// Classes from the Tech design all carry a "tm-" prefix so they never clash with the marketplace styles.
// t('btn dark sm') -> 'tm-btn tm-dark tm-sm'
export const t = (s) => s.split(' ').filter(Boolean).map((c) => `tm-${c}`).join(' ')

const PATHS = {
  soft: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 21h8M12 18v3" /></>,
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  wrench: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z" />,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12Z" />,
  net: <><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="M12 7v5M12 12l-6 5M12 12l6 5" /></>,
  shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  lock: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.4 3.5 5.2" /></>,
  box: <><path d="m21 8-9-5-9 5v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  gavel: <><path d="m14 4 6 6M10 8l6 6M3 21l7-7M8 3l7 7-3 3-7-7 3-3Z" /></>,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeoff: <><path d="M3 3l18 18" /><path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowup: <path d="M7 17 17 7M8 7h9v9" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z" />,
  userplus: <><circle cx="10" cy="8" r="4" /><path d="M2.5 20c.7-3.6 3.6-5.5 7.5-5.5M19 8v6M16 11h6" /></>,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
}
export const Ico = ({ name, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name] || PATHS.soft}</svg>
)
// Category names come from the API, so the icon is picked by keyword.
export const iconFor = (c = '') => /secur|cyber/i.test(c) ? 'shield' : /app|mobile|web|develop|code|solution/i.test(c) ? 'code'
  : /support|maint|help/i.test(c) ? 'wrench' : /consult|train|idea|advice/i.test(c) ? 'chat' : /network|hardware|infra/i.test(c) ? 'net' : 'soft'
// Avatar colour and initials come from the name, so the same person always looks the same.
const HUES = [['#6366f1', '#4338ca'], ['#0ea5e9', '#0369a1'], ['#10b981', '#047857'], ['#f59e0b', '#b45309'], ['#ec4899', '#be185d'], ['#8b5cf6', '#6d28d9'], ['#14b8a6', '#0f766e']]
export const hueOf = (s = '') => HUES[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length]
export const initials = (s = '') => (String(s).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('') || '?')
export const avatarStyle = (s) => ({ background: `linear-gradient(135deg, ${hueOf(s)[0]}, ${hueOf(s)[1]})` })
export const Verified = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified"><path d="M12 2l2.4 2 3.1-.2 1 3 2.6 1.8-1 3 1 3-2.6 1.8-1 3-3.1-.2L12 22l-2.4-2-3.1.2-1-3L2.9 15.4l1-3-1-3L5.5 7.6l1-3 3.1.2L12 2Z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" fill="none" stroke="#fff" strokeWidth="2" /></svg>
)

// Small data loader: { loading, data, error, reload }
export function useLoad(fn, deps = []) {
  const [s, setS] = useState({ loading: true, data: null, error: '' })
  const [n, setN] = useState(0)
  useEffect(() => {
    let off = false
    setS((x) => ({ ...x, loading: true, error: '' }))
    fn().then((data) => !off && setS({ loading: false, data, error: '' }))
      .catch((e) => !off && setS({ loading: false, data: null, error: e?.message || 'Something went wrong.' }))
    return () => { off = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n])
  return { ...s, reload: () => setN((x) => x + 1) }
}
export function LoadState({ s, children }) {
  if (s.loading) return <div className={t('grid')}>{[0, 1, 2, 3].map((i) => <div key={i} className={t('item')} style={{ height: 300 }}><div className="tg-skel" style={{ height: '100%', borderRadius: 0 }} /></div>)}</div>
  if (s.error) return <div className={t('empty')}><b>Could not load.</b><p>{s.error}</p><button className={t('btn dark sm')} onClick={s.reload}>Try again</button></div>
  return children
}

const TONES = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10']
export const toneOf = (id = '') => TONES[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length]

export function Pic({ p, className }) {
  const [bad, setBad] = useState(false)
  const img = p.images[0]
  return (
    <div className={`${t(`thumb ${toneOf(p.id || p.title)}`)} ${className || ''}`}>
      {img && !bad && <img className={t('pic')} src={img} alt="" loading="lazy" onError={() => setBad(true)} />}
      {p.category && <span className={t('badge')}>{p.category}</span>}
      {(!img || bad) && <ProductArt seed={p.id || p.title} category={p.category} />}
    </div>
  )
}

export function ProductCard({ p, to, onOpen, openLabel = 'View details' }) {
  const value = p.topBid ?? p.price
  return (
    <article className={t('item')}>
      <div onClick={onOpen ? () => onOpen(p) : undefined}><Pic p={p} /></div>
      <div className={t('body')}>
        {p.owner && <div className={t('ownerrow')}><span className={t('oav')} style={avatarStyle(p.owner)}>{initials(p.owner)}</span><b>{p.owner}</b><Verified /></div>}
        <h3>{p.title}</h3>
        <p className={t('clamp')}>{p.description}</p>
        <div className={t('tags')}>{p.demo && <span className={t('g')}>Demo available</span>}{p.status && <span>{p.status}</span>}{p.bidCount > 0 && <span>{p.bidCount} {p.bidCount === 1 ? 'bid' : 'bids'}</span>}{p.at && <span>{fdate(p.at)}</span>}</div>
        <div className={t('meta')}>
          <div className={t('price')}><small>{p.topBid != null ? 'highest bid' : p.price != null ? 'starting price' : 'bidding'}</small><b>{value != null ? num(value) : 'Open'}</b></div>
        </div>
        {onOpen ? (
          <div className={t('card-actions')}>
            <button type="button" className={t('btn dark sm')} onClick={() => onOpen(p)}>{openLabel}</button>
            {to && <Link className={t('link')} to={to}>Full page</Link>}
          </div>
        ) : to && <Link className={t('btn dark sm')} to={to}>View product</Link>}
      </div>
    </article>
  )
}

// Category chips + grid. Used on the home page (limit) and on /tech/products.
export function ProductBrowser({ products, categories, q = '', cat: initial = 'all', limit, linkTo = (p) => `/tech/products/${p.id}`, onChanged }) {
  const [cat, setCat] = useState(initial), [open, setOpen] = useState(null)
  useEffect(() => setCat(initial), [initial])
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const r = products.filter((p) => (cat === 'all' || p.category === cat)
      && (!needle || `${p.title} ${p.description} ${p.category} ${p.owner}`.toLowerCase().includes(needle)))
    return limit ? r.slice(0, limit) : r
  }, [products, q, cat, limit])
  return (
    <>
      {categories.length > 0 && (
        <div className={t('filters')} role="group" aria-label="Filter by category">
          {['all', ...categories].map((c) => (
            <button key={c} type="button" className={t(`chip${cat === c ? ' on' : ''}`)} aria-pressed={cat === c} onClick={() => setCat(c)}>{c === 'all' ? 'All' : c}</button>
          ))}
        </div>
      )}
      {list.length ? <div className={t('grid')}>{list.map((p) => <ProductCard key={p.id || p.title} p={p} to={linkTo ? linkTo(p) : undefined} onOpen={setOpen} openLabel="View & bid" />)}</div>
        : <div className={t('empty')}><b>No products found.</b><p>{products.length ? 'Try another category or a different search.' : 'Nothing has been listed yet.'}</p></div>}
      {open && <ProductModal p={products.find((x) => x.id === open.id) || open} mode="user" onClose={() => setOpen(null)} onChanged={onChanged} />}
    </>
  )
}

// ---------- shared building blocks for the light Tech screens ----------
export function Field({ id, label, hint, children, ...p }) {
  return (
    <div className={t('fld')}>
      <label htmlFor={id}>{label}</label>
      {children || <input id={id} {...p} />}
      {hint && <small>{hint}</small>}
    </div>
  )
}
export function PasswordField({ id, label, ...p }) {
  const [show, setShow] = useState(false)
  return (
    <div className={t('fld')}>
      <label htmlFor={id}>{label}</label>
      <div className={t('pw')}><input id={id} type={show ? 'text' : 'password'} {...p} /><button type="button" onClick={() => setShow((x) => !x)} aria-label={show ? 'Hide password' : 'Show password'}><Ico name={show ? 'eyeoff' : 'eye'} size={18} /></button></div>
    </div>
  )
}
export const Alert = ({ kind = '', children }) => children ? <div className={t(`alert ${kind}`)} role={kind === 'good' || kind === 'info' ? 'status' : 'alert'}>{children}</div> : null

// Photos used on the welcome, login and register screens.
export const PHOTOS = { plinth: PLINTH, desk: DESK }

// Framed photo with the small "Built for what's next." strip.
export function Photo({ src, label = "Built for what's next." }) {
  return (
    <figure className={t('photo')}>
      <img src={src} alt="" loading="eager" />
      <figcaption><Ico name="code" size={16} /><span>{label}</span></figcaption>
    </figure>
  )
}

// Numbered form section title: "01  YOUR ACCOUNT ————"
export const SectionTitle = ({ n, children }) => <div className={t('sec-title')}><b>{n}</b><span>{children}</span><i /></div>

export const PERKS = [
  ['shield', 'A community, not a crowd.', 'Every new member is reviewed by a NexOra admin.'],
  ['soft', 'Try it before you bid.', "Explore live demos with the owner's test login."],
  ['gavel', 'Good tech. Your next move.', 'Place a bid and follow its progress under My Bids.'],
]
export const Perk = ({ icon, title, children }) => <li><span className={t('pi')}><Ico name={icon} size={18} /></span><div><b>{title}</b>{children}</div></li>

// Split card for login / register: lilac story panel on the left, the form on the right.
// `side` = { title, text } from TECH_SIDE. Without `side` (or with `narrow`) it is a single centred card.
export function AuthShell({ side, children, narrow, variant = 'login', caption }) {
  const single = narrow || !side
  return (
    <div className={t('auth')}>
      <div className={t('auth-top')}>
        <Link className={t('back')} to="/tech"><Ico name="back" size={16} />Back to Tech Marketplace</Link>
        {caption && <span>{caption}</span>}
      </div>
      <div className={t(`auth-box${single ? ' narrow' : ''}`)}>
        {!single && (
          <aside className={t('auth-side')}>
            <span className={t('kicker')}>The next chapter starts here</span>
            <h2>{side.title}</h2>
            <p>{side.text}</p>
            <Photo src={variant === 'login' ? DESK : PLINTH} />
            <ul className={t('perks')}>{PERKS.map(([i, h, d]) => <Perk key={h} icon={i} title={h}>{d}</Perk>)}</ul>
            <p className={t('side-foot')}><span />A little inspiration. A lot of possibility.</p>
          </aside>
        )}
        <div className={t('auth-main')}>{children}</div>
      </div>
    </div>
  )
}
export const TECH_SIDE = (title, text) => ({ title, text })

// Big rounded card with a photo, used on the welcome page and the member home.
export function HeroCard({ src = PLINTH, tag = 'NexOra Tech', note = 'Good company. By design.', small = 'A little more peace of mind', foot = 'Software · Solutions · Possibilities' }) {
  return (
    <figure className={t('hcard')}>
      <div className={t('hcard-top')}><span><Ico name="code" size={15} />{tag}</span></div>
      <img src={src} alt="" loading="eager" />
      <div className={t('hcard-note')}><span className={t('hn-ic')}><Ico name="shield" size={20} /></span><div><small>{small}</small><b>{note}</b></div></div>
      <div className={t('hcard-foot')}>{foot}</div>
    </figure>
  )
}

// Numbers count up when they appear or change.
export function CountUp({ to }) {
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
