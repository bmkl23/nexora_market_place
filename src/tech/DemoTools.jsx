import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { authStore } from '../api/client'
import { demo, USE_MOCK } from './techApi'

// Only shown while the Tech API is mocked. Lets you walk through every state without real accounts.
export default function DemoTools({ onChange }) {
  const { auth } = useAuth()
  const [open, setOpen] = useState(false)
  if (!USE_MOCK) return null
  const done = (fn) => () => { fn(); onChange?.() }
  const fake = (role, contact) => () => { authStore.write({ token: 'demo', role, contact, exp: Math.floor(Date.now() / 1000) + 3000 }); window.location.assign('/tech') }
  return (
    <div className="demo">
      <button type="button" className="demo-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>Demo tools</button>
      {open && (
        <div className="demo-body">
          <p>Try the flow without the real API. Only affects this browser.</p>
          <b>Sample data</b>
          <div className="demo-row">
            <button onClick={done(demo.seed)}>Add sample requests</button>
            <button onClick={done(() => { demo.reset(); window.location.reload() })}>Clear all</button>
          </div>
          <b>Sign in as (fake session)</b>
          <div className="demo-row">
            <button onClick={fake('owner', '0779999001')}>Demo owner</button>
            <button onClick={fake('admin', '0779999000')}>Demo admin</button>
            {auth && <button onClick={() => { authStore.clear(); window.location.assign('/tech') }}>Sign out</button>}
          </div>
          {auth?.role === 'owner' && <>
            <b>My access status</b>
            <div className="demo-row">
              {['none', 'pending', 'enabled', 'rejected'].map((st) => <button key={st} onClick={done(() => demo.setMine(auth.contact, st))}>{st}</button>)}
            </div>
          </>}
          <small>A fake session is not valid on the real API, so other pages may sign you out. Use “Sign out” when you are done.</small>
        </div>
      )}
    </div>
  )
}
