import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { techApi, ownerStatus } from './techApi'
import TechWelcome from './TechWelcome'
import { t, Ico, Field, PasswordField, Alert, AuthShell, TECH_SIDE, SectionTitle } from './techUi'

function Gate({ icon, tone = '', title, children }) {
  return (
    <AuthShell narrow>
      <div className={t(`gate-ic ${tone}`)} aria-hidden="true"><Ico name={icon} size={26} /></div>
      <h1>{title}</h1>
      {children}
    </AuthShell>
  )
}

const pendingKey = (c) => `nexora.tech.owner.pending.${c}`
const flag = { get: (c) => { try { return !!localStorage.getItem(pendingKey(c)) } catch { return false } }, set: (c) => { try { localStorage.setItem(pendingKey(c), '1') } catch { /* ignore */ } }, clear: (c) => { try { localStorage.removeItem(pendingKey(c)) } catch { /* ignore */ } } }

// Wraps every Tech page. Decides by role what the visitor gets:
//   not logged in -> log in / register as a tech user
//   user          -> the marketplace (browse, bid)
//   owner         -> the tech-owner area, once the owner has a tech profile that an admin approved
//   admin         -> /tech/admin (approve or deactivate tech users and products)
export function TechGuard() {
  const { auth } = useAuth()
  const [state, setState] = useState(null) // owner only: 'enabled' | 'none' | 'pending' | 'error'
  const [err, setErr] = useState('')

  const check = useCallback(async () => {
    if (auth?.role !== 'owner') return
    setErr(''); setState(null)
    try { const s = await ownerStatus(); if (s === 'enabled') flag.clear(auth.contact); setState(s === 'none' && flag.get(auth.contact) ? 'pending' : s) }
    catch (e) { setErr(e.message || 'Could not check your access.'); setState('error') }
  }, [auth])
  useEffect(() => { check() }, [check])

  if (!auth) return <TechWelcome />
  if (auth.role === 'user') return <Outlet />
  if (auth.role === 'admin') return <Navigate to="/tech/admin" replace />
  if (auth.role !== 'owner') return <Gate icon="lock" title="No access"><p className={t('copy')}>This account type cannot use the Tech Marketplace.</p></Gate>

  if (state === null) return <Gate icon="soft" title="Checking your access…"><div className={t('skel')} /></Gate>
  if (state === 'error') return <Gate icon="lock" title="Something went wrong"><p className={t('copy')}>{err}</p><div className={t('gate-actions')}><button className={t('btn dark')} onClick={check}>Try again</button></div></Gate>
  if (state === 'enabled') return <Outlet />
  if (state === 'pending') {
    return (
      <Gate icon="clock" tone="wait" title="Waiting for admin approval">
        <p className={t('copy')}>Your tech owner request is with an admin. Once it is approved, <b>log out and log in again</b> to start listing products.</p>
        <div className={t('gate-actions')}><button className={t('btn')} onClick={check}>Check again</button></div>
      </Gate>
    )
  }
  return <OwnerForm onSent={() => { flag.set(auth.contact); setState('pending') }} />
}

// Redirects to /tech when the role does not match (owners and users see different pages).
export function OnlyRole({ role, children }) {
  const { auth } = useAuth()
  return auth?.role === role ? children : <Navigate to="/tech" replace />
}

const EMPTY = { profession: '', nic: '', description: '', linkedin: '', github: '', facebook: '' }
function ProfileFields({ f, set, from = '02' }) {
  return (
    <>
      <SectionTitle n={from}>A little about you</SectionTitle>
      <div className={t('row2')}>
        <Field id="pf" label="Profession" placeholder="e.g. Software Engineer" value={f.profession} onChange={set('profession')} required />
        <Field id="nic" label="NIC number" placeholder="Your NIC number" value={f.nic} onChange={set('nic')} required />
      </div>
      <Field id="pd" label="About you and what you build"><textarea id="pd" rows={3} placeholder="Tell us a little about yourself and your work…" value={f.description} onChange={set('description')} required /></Field>
      <SectionTitle n={String(Number(from) + 1).padStart(2, '0')}>Links (optional)</SectionTitle>
      <Field id="li" label="LinkedIn" type="url" placeholder="https://" value={f.linkedin} onChange={set('linkedin')} />
      <div className={t('row2')}>
        <Field id="gh" label="GitHub" type="url" placeholder="https://" value={f.github} onChange={set('github')} />
        <Field id="fb" label="Facebook" type="url" placeholder="https://" value={f.facebook} onChange={set('facebook')} />
      </div>
    </>
  )
}

// A logged-in owner who is not a tech owner yet. Name, phone and password come from the owner account.
function OwnerForm({ onSent }) {
  const [f, setF] = useState(EMPTY)
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { await techApi.registerOwner(f); onSent() }
    catch (ex) { if (ex.status === 409) onSent(); else setErr(ex.message) } // 409 = already requested
    finally { setBusy(false) }
  }
  return (
    <AuthShell variant="register" caption="Sell on Tech" side={TECH_SIDE('Big ideas. Better connections.', 'Reach buyers who are looking for software and technical solutions like yours.')}>
      <span className={t('tile')}><Ico name="userplus" size={24} /></span>
      <span className={t('kicker dark')}>Let's make it official</span>
      <h1>Become a tech owner.</h1>
      <p className={t('sub')}>Your name, phone number and password come from your seller account.</p>
      <div className={t('note')}><Ico name="shield" size={18} />An admin reviews every tech owner before they can list products.</div>
      <form className={t('form')} onSubmit={submit} style={{ gap: '1rem' }}>
        <ProfileFields f={f} set={set} from="01" />
        <Alert>{err}</Alert>
        <button className={t('btn accent lg block spread')} disabled={busy}><span>{busy ? 'Sending…' : 'Send request'}</span><Ico name="arrow" size={18} /></button>
      </form>
    </AuthShell>
  )
}

// /tech/register : a new person becomes a tech user (buyer).
export function TechRegister() {
  const { auth, login } = useAuth()
  const [f, setF] = useState({ contact: '', password: '', confirm: '', ...EMPTY })
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [waiting, setWaiting] = useState(false)
  const nav = useNavigate()
  if (auth && !waiting) return <Navigate to="/tech" replace />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (f.password.length < 8) return setErr('Password needs at least 8 characters.')
    if (f.password !== f.confirm) return setErr('Passwords do not match.')
    setBusy(true)
    try { await techApi.registerUser(f) }
    catch (ex) { setErr(ex.status === 409 ? `The server says this already exists (${ex.message}). The phone number or NIC may already be in use. Try Log in, or use different details.` : ex.message); setBusy(false); return }
    try { await login(f.contact.trim(), f.password); nav('/tech', { replace: true }) }
    catch (ex) { setWaiting(/^Request failed/.test(ex.message) ? true : ex.message) } // account exists but cannot log in yet: waiting for an admin
    setBusy(false)
  }
  if (waiting) {
    return (
      <Gate icon="clock" tone="wait" title="Registration received">
        <p className={t('copy')}>Your account is waiting for admin approval. Once it is approved, log in to open the Tech Marketplace.</p>
        {typeof waiting === 'string' && <Alert kind="info">Server reply: {waiting}</Alert>}
        <div className={t('gate-actions')}><Link className={t('btn dark')} to="/tech/login" state={{ from: '/tech' }}>Log in</Link></div>
      </Gate>
    )
  }
  return (
    <AuthShell variant="register" caption="A little introduction" side={TECH_SIDE('Big ideas. Better connections.', 'Join a space for people who build, discover, and bring good tech to life.')}>
      <span className={t('tile')}><Ico name="userplus" size={24} /></span>
      <span className={t('kicker dark')}>Let's make it official</span>
      <h1>Your next chapter starts here.</h1>
      <p className={t('sub')}>Create your free tech user account.</p>
      <div className={t('note')}><Ico name="shield" size={18} />An admin reviews every new member before they can log in.</div>
      <form className={t('form')} onSubmit={submit} style={{ gap: '1rem' }}>
        <SectionTitle n="01">Your account</SectionTitle>
        <Field id="tc" label="Phone number" inputMode="tel" autoComplete="username" placeholder="Enter your phone number" value={f.contact} onChange={set('contact')} required />
        <div className={t('row2')}>
          <PasswordField id="tp" label="Password" minLength={8} autoComplete="new-password" placeholder="Min. 8 characters" value={f.password} onChange={set('password')} required />
          <PasswordField id="tq" label="Confirm password" autoComplete="new-password" placeholder="Repeat it" value={f.confirm} onChange={set('confirm')} required />
        </div>
        <ProfileFields f={f} set={set} from="02" />
        <Alert>{err}</Alert>
        <button className={t('btn accent lg block spread')} disabled={busy}><span>{busy ? 'Sending…' : 'Create account'}</span><Ico name="arrow" size={18} /></button>
      </form>
      <p className={t('alt')}>Already have an account? <Link to="/tech/login" state={{ from: '/tech' }}>Log in</Link></p>
    </AuthShell>
  )
}
