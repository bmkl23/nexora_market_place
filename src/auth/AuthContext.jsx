import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, authStore, parseLogin } from '../api/client'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'user' ? '/tech' : '/owner')

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => authStore.read())

  // API layer fires this when the server rejects the token.
  useEffect(() => {
    const on = () => setAuth(null)
    window.addEventListener('nexora:logout', on)
    return () => window.removeEventListener('nexora:logout', on)
  }, [])
  // Log out automatically when the token expires.
  useEffect(() => {
    if (!auth?.exp) return
    const ms = auth.exp * 1000 - Date.now()
    if (ms <= 0) { authStore.clear(); setAuth(null); return }
    const id = setTimeout(() => { authStore.clear(); setAuth(null) }, Math.min(ms, 2 ** 31 - 1))
    return () => clearTimeout(id)
  }, [auth])

  const login = useCallback(async (contact, password) => {
    const a = parseLogin(await authApi.login(contact, password))
    if (!a.token) throw new Error('Login failed. No token was returned.')
    authStore.write(a); setAuth(a); return a
  }, [])
  const logout = useCallback(() => { authStore.clear(); setAuth(null) }, [])
  const value = useMemo(() => ({ auth, login, logout }), [auth, login, logout])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
