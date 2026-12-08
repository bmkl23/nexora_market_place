import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import './tm.css'

// Sub-navigation shown on every Tech Marketplace page.
export default function TechNav() {
  const { auth } = useAuth()
  const tabs = [
    { to: '/tech', label: 'Browse', end: true },
    { to: '/tech/inquiries', label: 'My inquiries' },
    ...(auth?.role === 'owner' ? [{ to: '/tech/sell', label: 'Sell' }] : []),
    ...(auth?.role === 'admin' ? [{ to: '/tech/admin', label: 'Access requests' }] : []),
  ]
  return (
    <div className="tm tm-navbar">
      <div className="container">
        <nav className="tm-tabs" aria-label="Tech Marketplace">
          {tabs.map((t) => <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'on' : '')}>{t.label}</NavLink>)}
        </nav>
      </div>
    </div>
  )
}
