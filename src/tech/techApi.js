// Tech Marketplace API (NexOra_postman_collection_v3). Same login and JWT as the rest of NexOra.
//
// Roles in the token:
//   user  = a tech user (buyer). Registers with POST /tech/user, browses products and places bids.
//   owner = a normal shop owner. A tech owner is an owner who also sent POST /tech/owner (profile) and lists tech products.
//   admin = admin.
// The collection has no example responses, so every response is read defensively by the mappers below.
// If the backend uses other field names, fix them ONLY in this file.
import { request, ApiError } from '../api/client'

// Known key first (the categories endpoint answers { cats: [...] }), otherwise the first array found in the response.
const list = (r, ...keys) => (Array.isArray(r) ? r : keys.map((k) => r?.[k]).find(Array.isArray) || (r && typeof r === 'object' ? Object.values(r).find(Array.isArray) : null) || [])
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '')

// Real shape (GET /tech/products/owner): { _id, user_id, images[], title, category, demo_url, test_user_credentials, description, status: true, bids: [{ _id, product_id, bid, user_id }] }
const oid = (x) => (x && typeof x === 'object' ? x.$oid || '' : x || '')
// status can be true/false or a word. Anything that is not clearly "off" counts as active.
const productActive = (st) => st === false ? false : typeof st === 'string' ? !/^(inactive|pending|rejected|hidden|deactivated|false)$/i.test(st.trim()) : true
// A Mongo ObjectId starts with the creation time (seconds, hex).
const idDate = (id) => (/^[0-9a-f]{24}$/i.test(String(id || '')) ? new Date(parseInt(String(id).slice(0, 8), 16) * 1000).toISOString() : '')
const mapProduct = (p = {}) => {
  const bids = Array.isArray(p.bids) ? p.bids : []
  const amounts = bids.map((b) => Number(b?.bid ?? b?.amount)).filter((n) => !isNaN(n))
  return {
    id: String(p.id || p._id || p.product_id || ''),
    title: p.title || p.name || 'Untitled product',
    category: p.category || '',
    images: (Array.isArray(p.images) ? p.images : []).map(safeUrl).filter(Boolean),
    demo: safeUrl(p.demo_url),
    creds: p.test_user_credentials || '',
    description: p.description || '',
    owner: p.owner_name || (typeof p.owner === 'string' ? p.owner : p.owner?.name || p.owner?.contact) || p.seller || '',
    ownerId: String(oid(p.user_id) || oid(p.owner_id) || oid(p.owner?._id) || ''),
    active: productActive(p.status),
    status: typeof p.status === 'boolean' ? (p.status ? 'Active' : 'Inactive') : p.status || '',
    bidList: bids.map((b) => ({ amount: Number(b?.bid ?? b?.amount), by: String(oid(b?.user_id) || '') })).filter((b) => !isNaN(b.amount)),
    price: p.price ?? p.base_price ?? p.min_bid ?? null,
    topBid: p.highest_bid ?? p.current_bid ?? p.top_bid ?? (amounts.length ? Math.max(...amounts) : null),
    bidCount: bids.length,
    at: p.created_at || p.created || idDate(p._id || p.id), // products carry no date field, so the date inside the Mongo id is used
  }
}
const mapBid = (b = {}) => ({
  id: String(b.id || b._id || b.bid_id || `${b.product_id}-${b.bid}`),
  productId: String(b.product_id || b.product?.id || b.product?._id || (typeof b.product === 'string' ? b.product : '') || ''),
  title: b.product_title || b.title || b.product?.title || '',
  amount: b.bid ?? b.amount ?? '',
  status: b.status || '',
  at: b.created_at || b.created || '',
})
const names = (r) => list(r, 'cats', 'categories', 'data', 'items').map((c) => (typeof c === 'string' ? c : c?.name || c?.title || c?.category || c?.category_name || c?.label || c?.value || '')).filter(Boolean)
const uniq = (a) => [...new Set(a.filter(Boolean))]
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => String(v ?? '').trim() !== ''))

// Admin lists can come back as a plain array or grouped ({ users: { confirmed_x: [...], pending_x: [...] } }) like /admin/owners.
// collect() walks the response, gathers every object inside any array and remembers the group name it was found under.
function collect(node, group = '', out = []) {
  if (Array.isArray(node)) node.forEach((x) => { if (x && typeof x === 'object' && !Array.isArray(x)) out.push({ ...x, __group: group }) })
  else if (node && typeof node === 'object') Object.entries(node).forEach(([k, v]) => collect(v, k, out))
  return out
}
// Keys that look like secrets are removed, so a raw copy is safe to paste when asking for help.
const scrub = (v) => Array.isArray(v) ? v.map(scrub) : v && typeof v === 'object'
  ? Object.fromEntries(Object.entries(v).filter(([k]) => !/pass|hash|token|secret/i.test(k)).map(([k, x]) => [k, scrub(x)])) : v
// One level of nested objects ({ user: {...}, profile: {...} }) is merged into the record.
const flat = (o) => { const r = { ...o }; Object.values(o).forEach((v) => { if (v && typeof v === 'object' && !Array.isArray(v)) Object.entries(v).forEach(([k, x]) => { if (!(k in r)) r[k] = x }) }); return r }
// Which id the activate/deactivate endpoints get: 'account' = the login account's id (tech_user.user_id), 'profile' = tech_user._id.
// Every new tech_user starts with status true, so the flag that really blocks login is user.status, which belongs to the account.
// If Approve does not unlock login, flip this one word and test again.
const ACTIVATE_WITH = 'profile'
const mapUser = (raw = {}) => {
  const u = flat(raw), grp = String(u.__group || '').toLowerCase()
  // A tech user has two records: tech_user (profile) and user (the login account). Login checks user.status, so that one decides "active".
  const acct = raw.user && typeof raw.user === 'object' && 'status' in raw.user ? raw.user : null
  const prof = raw.tech_user && typeof raw.tech_user === 'object' ? raw.tech_user : null
  const st = acct ? acct.status : u.status
  const accountId = String(oid(prof?.user_id) || oid(u.user_id) || '')
  let active = st === true || /^(active|approved|confirmed)$/i.test(String(st)) || (/confirmed|active/.test(grp) && !/inactive/.test(grp))
  if (st === false || /^(inactive|pending|rejected|deactivated)$/i.test(String(st)) || /pending|inactive/.test(grp)) active = false
  return {
    id: ACTIVATE_WITH === 'account' && accountId ? accountId : String(oid(u._id) || oid(u.id) || u.user_id || u.userId || u.tech_user_id || ''),
    // every id this person may appear under on a product (products carry user_id)
    refs: [oid(u._id), oid(u.id), oid(u.user_id), oid(u.userId), oid(u.tech_user_id), oid(u.owner_id)].map(String).filter(Boolean),
    contact: u.contact || u.phone || u.phone_number || u.contact_number || u.mobile || '', name: u.name || u.full_name || '', role: u.role || u.type || '',
    profession: u.profession || '', nic: u.nic || u.nic_number || '', description: u.description || '',
    linkedin: safeUrl(u.linkedin), github: safeUrl(u.github), facebook: safeUrl(u.facebook), at: u.created_at || u.created || '', active, raw: scrub(raw),
  }
}

export const techApi = {
  // ---- accounts ----
  // New person: creates the tech user (contact + password + profile). Public endpoint.
  registerUser: (f) => request('/tech/user', { method: 'POST', body: clean({
    contact: f.contact.trim(), password: f.password, profession: f.profession, nic: f.nic, description: f.description,
    linkedin: f.linkedin, github: f.github, facebook: f.facebook }) }),
  // Existing owner: only the profile is sent; contact and password come from the owner account.
  registerOwner: (f) => request('/tech/owner', { method: 'POST', auth: true, body: clean({
    profession: f.profession, nic: f.nic, description: f.description, linkedin: f.linkedin, github: f.github, facebook: f.facebook }) }),

  // ---- reading ----
  categories: async () => names(await request('/tech/categories', { auth: true })),
  userProducts: async () => list(await request('/tech/products/user', { auth: true }), 'products', 'data', 'items').map(mapProduct),
  // keepAuth: for an owner who is not a tech owner yet this may answer 401/403/404 and must not log them out.
  ownerProducts: async () => list(await request('/tech/products/owner', { auth: true, keepAuth: true }), 'products', 'data', 'items').map(mapProduct),
  // Products + category names for the browse screens (categories fall back to the ones found on the products).
  async browse() {
    const products = await this.userProducts()
    const apiCats = await this.categories().catch(() => [])
    return { products, categories: uniq([...apiCats, ...products.map((p) => p.category)]) }
  },

  // ---- writing ----
  addProduct: (f) => request('/tech/products', { method: 'POST', auth: true, body: clean({
    images: f.images, title: f.title.trim(), category: f.category, demo_url: f.demo_url.trim(),
    test_user_credentials: f.test_user_credentials.trim(), description: f.description.trim() }) }),
  // ---- admin ----
  adminUsers: async () => collect(await request('/tech/admin/users', { auth: true })).map(mapUser),
  // Marketplace admin endpoints for shop owners. A tech owner is a normal owner with a tech profile, so approving the owner account is done here.
  adminOwners: async () => collect(await request('/admin/owners', { auth: true })).map(mapUser),
  setOwnerActive: (id, on) => request(`/admin/owners/${encodeURIComponent(id)}/${on ? 'activate' : 'deactivate'}`, { method: 'PUT', auth: true }),
  adminProducts: async () => collect(await request('/tech/admin/products', { auth: true })).map(mapProduct),
  // The server can answer 200 with { message: "User activated successfully", success: false } when nothing was actually changed.
  setUserActive: async (id, on) => {
    const r = await request(`/tech/admin/users/${encodeURIComponent(id)}/${on ? 'activate' : 'deactivate'}`, { method: 'PUT', auth: true })
    if (r && r.success === false) throw new Error(`The server did not change this account (success: false). Check the id it was sent: ${id}`)
    return r
  },
  // Tech products use the normal admin product endpoints (PUT /admin/products/{id}/activate|deactivate), as confirmed in the v4 collection.
  setProductActive: (id, on) => request(`/admin/products/${encodeURIComponent(id)}/${on ? 'activate' : 'deactivate'}`, { method: 'PUT', auth: true }),

  placeBid: (productId, amount) => request('/tech/bid/user', { method: 'POST', auth: true, body: { product_id: productId, bid: String(amount) } }),
  myBids: async () => list(await request('/tech/bid/user', { auth: true }), 'bids', 'data', 'items').map(mapBid),
}
export { ApiError }

// Owner without a tech profile yet: 'enabled' | 'none' | 'error'. A 401/403/404 on the owner list means "not a tech owner (yet)".
export async function ownerStatus() {
  try { await techApi.ownerProducts(); return 'enabled' }
  catch (e) { return e instanceof ApiError && [401, 403, 404].includes(e.status) ? 'none' : Promise.reject(e) }
}
export const fdate = (x) => { const d = new Date(x); return x && !isNaN(d) ? d.toLocaleDateString() : '' }
export const num = (n) => Number(n).toLocaleString('en-US')
export { safeUrl }
