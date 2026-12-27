import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../theme/ThemeProvider'
import { useAuth, homeFor } from '../auth/AuthContext'
import { useShop } from '../state/ShopState'
import { useCategories } from '../hooks/useShops'
import Icon from '../components/Icon'
import SpaceSwitch from '../tech/SpaceSwitch'

const LINKS = [{ to: '/', label: 'Home', end: true }, { to: '/shops', label: 'All shops' }, { to: '/play', label: 'Play & Save' }]

export default function MarketHeader() {
  const { bp } = useStore()
  const { auth, logout } = useAuth()
  const { cartCount, wishCount } = useShop()
  const cats = useCategories()
  const nav = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState(''), [cat, setCat] = useState('')
  const { pathname, search: urlSearch } = useLocation()
  const compact = bp === 'mobile' || bp === 'tablet'

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    const onList = pathname === '/shops' || pathname.startsWith('/c/')
    setQ(onList ? (new URLSearchParams(urlSearch).get('q') || '') : '')
    if (pathname.startsWith('/c/')) setCat(decodeURIComponent(pathname.slice(3)))
    else if (pathname === '/shops') setCat('')
  }, [pathname, urlSearch])

  const search = (e) => {
    e.preventDefault(); setOpen(false)
    const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
    nav(`${cat ? `/c/${encodeURIComponent(cat)}` : '/shops'}${qs}`)
  }
  const cls = ({ isActive }) => (isActive ? 'on' : '')
  // A plain function, not a component: a component declared inside render is a new type on every keystroke, so React rebuilt the input and it lost focus after one character.
  const searchBox = (full) => (
    <form className={`mk-search ${full ? 'full' : ''}`} onSubmit={search} role="search">
      <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
        <option value="">All</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shops" aria-label="Search shops" autoComplete="off" enterKeyHint="search" />
      <button type="submit" aria-label="Search"><Icon name="search" size={18} /></button>
    </form>
  )

  return (
    <>
      <header className={`hdr mk-hdr ${scrolled ? 'scrolled' : ''}`} style={{ '--hdr-h': '66px', position: 'sticky', color: 'var(--text)' }}>
        {!compact && <div className="mk-spacebar"><div className="container"><SpaceSwitch /></div></div>}
        <div className="mk-top">
        <div className="container hdr-row">
          {compact && <button className="hdr-menu" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>}
          <Link to="/" className="logo"><span className="logo-mark" aria-hidden="true" />NexOra</Link>
          {!compact && searchBox(false)}
          <div className="hdr-actions">
            {!compact && (auth
              ? <>{auth.role === 'admin' && <Link className="mk-acct mk-approvals" to="/admin"><small>Admin</small><b>Marketplace approvals</b></Link>}
                  <Link className="mk-acct" to={homeFor(auth.role)}><small>Hello, {auth.role}</small><b>Dashboard</b></Link>
                  <button className="mk-acct as-btn" onClick={logout}><small>Not you?</small><b>Log out</b></button></>
              : <Link className="mk-acct" to="/login"><small>Hello, sign in</small><b>Seller / Admin</b></Link>)}
            <Link to="/cart" aria-label="Cart" className="hdr-badge ibtn"><Icon name="bag" />{cartCount > 0 && <i>{cartCount}</i>}</Link>
          </div>
        </div>
        {compact && <div className="container mk-mobsearch">{searchBox(true)}</div>}
        </div>
        {!compact && !pathname.startsWith('/play') && (
          <nav className="mk-subnav" aria-label="Main">
            <div className="container mk-subnav-in">
              {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={cls}>{l.label}</NavLink>)}
              <span className="mk-sep" aria-hidden="true" />
              {cats.map((c) => <NavLink key={c} to={`/c/${encodeURIComponent(c)}`} className={cls}>{c}</NavLink>)}
              <Link to="/register" className="mk-sell">Sell on NexOra</Link>
            </div>
          </nav>
        )}
      </header>

      {open && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={() => setOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-top"><span className="logo"><span className="logo-mark" aria-hidden="true" />NexOra</span>
              <button aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="close" /></button></div>
            <nav>
              <SpaceSwitch onNavigate={() => setOpen(false)} />
              {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>{l.label}</NavLink>)}
              <h4 className="drawer-h">Categories</h4>
              {cats.map((c) => <NavLink key={c} to={`/c/${encodeURIComponent(c)}`} onClick={() => setOpen(false)}>{c}</NavLink>)}
              <h4 className="drawer-h">Account</h4>
              {auth
                ? <>{auth.role === 'admin' && <Link to="/admin" onClick={() => setOpen(false)}>Marketplace approvals</Link>}<Link to={homeFor(auth.role)} onClick={() => setOpen(false)}>Dashboard</Link>
                    <a href="#" onClick={(e) => { e.preventDefault(); logout(); setOpen(false) }}>Log out</a></>
                : <><Link to="/login" onClick={() => setOpen(false)}>Seller / Admin log in</Link><Link to="/register" onClick={() => setOpen(false)}>Open a shop</Link></>}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
