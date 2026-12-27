import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ThemeProvider } from '../theme/ThemeProvider'
import { MARKET_CONFIG } from '../market/config'
import { useAuth } from '../auth/AuthContext'
import SpaceSwitch from './SpaceSwitch'
import TechBoundary from './TechBoundary'
import { t, Ico } from './techUi'
import './tech.css'
import './tm.css'
import './tm-extra.css'
import './tm-ui.css'
import './tm-atelier.css'

// Own header and footer for the Tech Marketplace; the gate/register/admin screens render inside <TechBoundary><Outlet /></TechBoundary>.
export default function TechLayout() {
  const { auth, logout } = useAuth()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [q, setQ] = useState('')
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  const search = (e) => { e.preventDefault(); nav(`/tech/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`) }

  return (
    <ThemeProvider config={MARKET_CONFIG}>
      <div className="tm">
        <div className={t('spacebar')}><SpaceSwitch /></div>
        <header className={t('hdr')}>
          <div className={t('wrap')}>
            <Link className={t('logo')} to="/tech"><i />NexOra <small>Tech</small></Link>
            {auth?.role === 'user' && (
              <form className={t('search')} role="search" onSubmit={search}>
                <Ico name="search" size={18} />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search" />
                <button>Search</button>
              </form>
            )}
            <div className={t('hdr-links')}>
              {auth ? (
                <>
                  {auth.role === 'user' && <Link className={t('btn')} to="/tech/bids">My bids</Link>}
                  {auth.role === 'admin' && <Link className={t('btn')} to="/tech/admin">Tech approvals</Link>}
                  {auth.role === 'owner' && <><Link className={t('btn')} to="/tech/owner">My products</Link><Link className={t('btn')} to="/tech/owner/new">Add product</Link></>}
                  <div className={t('user')}>
                    <span className={t('av-s')} aria-hidden="true">{String(auth.role || '?')[0]}</span>
                    <span className={t('uname')}>{auth.contact || auth.role}<small style={{ opacity: 0.6 }}> · {auth.role}</small></span>
                    <button onClick={logout} title="Log out">Log out</button>
                  </div>
                </>
              ) : <><Link className={t('btn')} to="/tech/register">Register</Link><Link className={t('btn dark')} to="/tech/login" state={{ from: '/tech' }}>Log in</Link></>}
            </div>
          </div>
        </header>
        <main className={t('main')}><TechBoundary><Outlet /></TechBoundary></main>
        <footer>
          <div className={t('wrap')}><span>NexOra Tech Marketplace</span><span><Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link></span></div>
        </footer>
      </div>
    </ThemeProvider>
  )
}
