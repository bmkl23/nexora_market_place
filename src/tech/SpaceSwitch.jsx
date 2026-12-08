import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import './tech.css'

export const SPACES = [
  { key: 'game', to: '/play', label: 'Game Hub' },
  { key: 'market', to: '/', label: 'Marketplace' },
  { key: 'tech', to: '/tech', label: 'Tech Marketplace' },
]
export const spaceOf = (p) => (p.startsWith('/play') ? 'game' : p.startsWith('/tech') ? 'tech' : 'market')

// Switches between the three NexOra places.
export default function SpaceSwitch({ onNavigate }) {
  const cur = spaceOf(useLocation().pathname)
  const { auth } = useAuth()
  // like the Tech tab, the admin's Marketplace tab opens the approvals page
  const spaces = SPACES.map((s) => (s.key === 'market' && auth?.role === 'admin' ? { ...s, to: '/admin' } : s))
  return (
    <nav className="spaces" aria-label="NexOra places">
      {spaces.map((s) => <Link key={s.key} to={s.to} onClick={onNavigate} className={cur === s.key ? 'on' : ''} aria-current={cur === s.key ? 'page' : undefined}>{s.label}</Link>)}
    </nav>
  )
}
