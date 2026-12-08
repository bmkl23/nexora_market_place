import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, homeFor } from '../auth/AuthContext'
import { authApi } from '../api/client'

function Field({ label, id, ...p }) {
  return <div className="field"><label htmlFor={id}>{label}</label><input id={id} {...p} /></div>
}

export function LoginPage() {
  const { auth, login } = useAuth()
  const nav = useNavigate(), loc = useLocation()
  const [contact, setContact] = useState(''), [password, setPassword] = useState('')
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (auth) return <Navigate to={loc.state?.from || homeFor(auth.role)} replace />

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { const a = await login(contact.trim(), password); nav(loc.state?.from || homeFor(a.role), { replace: true }) }
    catch (ex) {
      // 401 = wrong details. For 400/403/422 show what the server actually said (e.g. account not approved yet) when it said something.
      const said = !/^Request failed/.test(ex.message)
      if (/inactive/i.test(ex.message)) return setErr('Your account is waiting for admin approval. Please try again after it is approved.')
      setErr(ex.status === 401 || ([400, 403, 422].includes(ex.status) && !said) ? 'That phone number or password is not right.' : ex.message)
    }
    finally { setBusy(false) }
  }
  return (
    <div className="container section page-top">
      <form className="auth-card" onSubmit={submit}>
        <h1>Welcome back</h1>
        <p>Log in to your seller or admin account. Shoppers do not need an account.</p>
        <div className="role-hint"><span>Shop owner → /owner</span><span>Admin → /admin</span></div>
        <Field label="Phone number" id="c" inputMode="tel" autoComplete="username" value={contact} onChange={(e) => setContact(e.target.value)} required />
        <Field label="Password" id="p" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {err && <p className="form-error" role="alert">{err}</p>}
        <button className="btn btn-filled btn-large shape-pill btn-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="auth-alt">New seller? <Link to="/register">Open a shop</Link></p>
      </form>
    </div>
  )
}

export function RegisterPage() {
  const { auth, login } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', contact: '', password: '' })
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (auth) return <Navigate to={homeFor(auth.role)} replace />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try {
      await authApi.registerOwner(f.name.trim(), f.contact.trim(), f.password)
      await login(f.contact.trim(), f.password); nav('/owner', { replace: true })
    } catch (ex) { setErr(ex.status === 409 ? 'That phone number is already registered.' : ex.message) }
    finally { setBusy(false) }
  }
  return (
    <div className="container section page-top">
      <form className="auth-card" onSubmit={submit}>
        <h1>Open a shop</h1>
        <p>Create a seller account. You can set up your shop and theme next.</p>
        <Field label="Your name" id="n" autoComplete="name" value={f.name} onChange={set('name')} required />
        <Field label="Phone number" id="c" inputMode="tel" autoComplete="username" value={f.contact} onChange={set('contact')} required />
        <Field label="Password" id="p" type="password" minLength={8} autoComplete="new-password" value={f.password} onChange={set('password')} required />
        <p className="hint">At least 8 characters.</p>
        {err && <p className="form-error" role="alert">{err}</p>}
        <button className="btn btn-filled btn-large shape-pill btn-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="auth-alt">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  )
}
