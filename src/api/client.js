// Two backends: API Gateway (auth, shops, products, orders) and the design/games server.
const BASE = import.meta.env.VITE_API_BASE || '/api'
const DESIGN_BASE = import.meta.env.VITE_DESIGN_API_BASE || '/design-api'

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status }
}

/* ---------- auth storage (token + role) ---------- */
const AUTH_KEY = 'nexora.auth'
export const authStore = {
  read() {
    try {
      const a = JSON.parse(localStorage.getItem(AUTH_KEY))
      if (!a?.token) return null
      if (a.exp && a.exp * 1000 < Date.now()) { localStorage.removeItem(AUTH_KEY); return null }
      return a
    } catch { return null }
  },
  write: (a) => localStorage.setItem(AUTH_KEY, JSON.stringify(a)),
  clear: () => localStorage.removeItem(AUTH_KEY),
}
// Login response -> { token, role, contact, exp } (exp/contact are read from the JWT payload)
export function parseLogin(res) {
  let p = {}
  try { p = JSON.parse(atob(res.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) } catch { /* opaque token */ }
  return { token: res.access_token, role: res.role || p.role, contact: p.contact_number, exp: p.exp }
}

/* ---------- request helper ---------- */
const safeJson = (t) => { try { return JSON.parse(t) } catch { return t } }
function messageFrom(data, status) {
  const m = data?.message || data?.detail || data?.error
  if (typeof m === 'string') return m
  if (Array.isArray(m) && m[0]?.msg) return m[0].msg
  return `Request failed (${status})`
}

// auth: false = never send token, 'optional' = send if logged in, true = required
// keepAuth: a 401 here must NOT log the person out (used for the "is this owner a tech owner yet?" check)
export async function request(path, { method = 'GET', body, timeout = 90000, base = BASE, auth = false, keepAuth = false } = {}) {
  const a = auth ? authStore.read() : null
  if (auth === true && !a) throw new ApiError('Please log in to continue.', 401)
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(a ? { Authorization: `Bearer ${a.token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    })
    const text = await res.text()
    const data = text ? safeJson(text) : null
    if (res.status === 401 && a && !keepAuth) { authStore.clear(); window.dispatchEvent(new Event('nexora:logout')) }
    if (!res.ok) throw new ApiError(messageFrom(data, res.status), res.status)
    return data
  } catch (e) {
    if (e.name === 'AbortError') throw new ApiError('The request timed out. Try again.', 0)
    if (e instanceof ApiError) throw e
    throw new ApiError('Cannot reach the server. Check your connection.', 0)
  } finally { clearTimeout(t) }
}

export const authApi = {
  login: (contact, password) => request('/auth/login', { method: 'POST', body: { contact, password } }),
  registerOwner: (name, contact, password) => request('/auth/register/owner', { method: 'POST', body: { name, contact, password } }),
}
export const shopsApi = {
  byCategory: (category) => request(`/shop/user/${encodeURIComponent(category)}`),   // public
  categories: () => request('/shop/get/categories', { auth: true }),               // needs login
  mine: () => request('/shop/get/owner', { auth: true }),
  add: ({ category, name, description, config_id }) => request('/shop/add', { method: 'POST', auth: true, body: { category, name, description, config_id } }),
  all: () => request('/shop/get/admin', { auth: true }),
}
export const productsApi = {
  byShop: (shopId) => request(`/product/shop/${shopId}`, { auth: 'optional' }),
  add: (shopId, { name, code, description, images }) =>
    request(`/product/shop/${shopId}`, { method: 'POST', auth: true, body: { name, code, description, images } }),
  hide: (productId, shopId) => request(`/product/hide/${productId}/shop/${shopId}`, { method: 'PUT', auth: true }),
  activate: (productId, shopId) => request(`/product/activate/${productId}/shop/${shopId}`, { method: 'PUT', auth: true }),
}
export const designsApi = {
  list: () => request('/design-configs', { base: DESIGN_BASE }),
  get: (id) => request(`/design-configs/${id}`, { base: DESIGN_BASE }),
  create: (description) => request('/design-configs', { method: 'POST', base: DESIGN_BASE, body: { shop_owner_design_description: description } }),
}

// Game offers: an owner attaches a game + prize to a product; shoppers win that prize by playing.
export const gameOffersApi = {
  list: () => request('/game-offers'),                                   // public: offers shoppers can play now
  mine: () => request('/game-offers/owner', { auth: true }),             // the owner's own offers
  games: () => request('/game-offers/games', { auth: true }),            // games an owner can choose from
  create: ({ product_id, offering_id, shop_id, prize }) =>
    request('/game-offers', { method: 'POST', auth: true, body: { product_id, offering_id, shop_id, prize_type: 'product', prize } }),
  activate: (id) => request(`/game-offers/${id}/activate`, { method: 'PATCH', auth: true }),
  deactivate: (id) => request(`/game-offers/${id}/deactivate`, { method: 'PATCH', auth: true }),
}

// Marketplace admin: owners, shops and products. Each list can be a plain array or grouped ({ confirmed_x: [...], pending_x: [...] }).
export const adminApi = {
  owners: () => request('/admin/owners', { auth: true }),
  shops: () => request('/admin/shops', { auth: true }),
  products: () => request('/admin/products', { auth: true }),
  setActive: (kind, id, on) => request(`/admin/${kind}/${encodeURIComponent(id)}/${on ? 'activate' : 'deactivate'}`, { method: 'PUT', auth: true }),
}
