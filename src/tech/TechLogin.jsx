import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { t, Field, PasswordField, Alert, AuthShell, TECH_SIDE } from './techUi'

// Where each role lands after logging in. A /tech page the person came from wins.
const landing = (role, from) => (from && String(from).startsWith('/tech') ? from : role === 'admin' ? '/tech/admin' : role === 'owner' ? '/tech/owner' : '/tech')

// /tech/login : one login form for tech users, tech owners and the admin.
export default function TechLogin() {
  const { auth, login } = useAuth()
  const nav = useNavigate(), loc = useLocation()
  const [contact, setContact] = useState(''), [password, setPassword] = useState('')
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const from = loc.state?.from
  if (auth) return <Navigate to={landing(auth.role, from)} replace />

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { const a = await login(contact.trim(), password); nav(landing(a.role, from), { replace: true }) }
    catch (ex) {
      const said = !/^Request failed/.test(ex.message)
      if (/inactive|pending|approv/i.test(ex.message)) setErr(`Your account is not active yet. Server reply: "${ex.message}". If an admin already activated it, ask them to check the account again.`)
      else setErr(ex.status === 401 || ([400, 403, 422].includes(ex.status) && !said) ? 'That phone number or password is not right.' : ex.message)
    } finally { setBusy(false) }
  }

  return (
    <AuthShell side={TECH_SIDE('Welcome back to the Tech Marketplace', 'Log in to browse software and technical solutions, manage your listings, or review members.')}>
      <h1>Log in</h1>
      <p className={t('sub')}>Tech users, tech owners and admins all log in here.</p>
      <form className={t('form')} onSubmit={submit} style={{ gap: '1rem' }}>
        <Field id="tl-c" label="Phone number" inputMode="tel" autoComplete="username" placeholder="07XXXXXXXX" value={contact} onChange={(e) => setContact(e.target.value)} required />
        <PasswordField id="tl-p" label="Password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Alert>{err}</Alert>
        <button className={t('btn dark lg block')} disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <div className={t('divider')}>New here?</div>
      <p className={t('alt')}><Link to="/tech/register">Register as a tech user</Link> · <Link to="/register">Open a seller account</Link></p>
    </AuthShell>
  )
}
