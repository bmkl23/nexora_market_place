import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

export default function RequireRole({ roles, children }) {
  const { auth } = useAuth()
  const loc = useLocation()
  if (!auth) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (!roles.includes(auth.role)) {
    return <div className="container section"><div className="notice"><b>You do not have access to this page.</b><p>Signed in as {auth.role}.</p></div></div>
  }
  return children
}
