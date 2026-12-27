import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { t, Ico, Field, PasswordField, Alert, AuthShell, TECH_SIDE } from './techUi'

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
    <AuthShell variant="login" caption="Your next chapter" side={TECH_SIDE('Great to have you back.', 'Your next great find, your latest listing, your next opportunity. All in one place.')}>
      <span className={t('tile')}><Ico name="lock" size={24} /></span>
      <span className={t('kicker dark')}>Hello again</span>
      <h1>Welcome back.</h1>
      <p className={t('sub')}>Log in to your little world of possibilities.</p>
      <form className={t('form')} onSubmit={submit} style={{ gap: '1.1rem' }}>
        <Field id="tl-c" label="Phone number" inputMode="tel" autoComplete="username" placeholder="Enter your phone number" value={contact} onChange={(e) => setContact(e.target.value)} required />
        <PasswordField id="tl-p" label="Password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <p className={t('hint')}>Tech users, shop owners, and admins all log in here.</p>
        <Alert>{err}</Alert>
        <button className={t('btn accent lg block spread')} disabled={busy}><span>{busy ? 'Logging in…' : 'Log in'}</span><Ico name="arrow" size={18} /></button>
      </form>
      <div className={t('divider')}>New around here?</div>
      <Link className={t('btn outline lg block')} to="/tech/register">Create your tech account <Ico name="arrow" size={16} /></Link>
      <p className={t('alt')}><Link to="/register">Here to sell? Open a seller account <Ico name="arrowup" size={13} /></Link></p>
    </AuthShell>
  )
}
