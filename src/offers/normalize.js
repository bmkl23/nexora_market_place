// Turns whatever the game-offers API returns into one predictable shape.
// If the real response uses other field names, adjust THIS file only.

const idOf = (x) => (x == null ? '' : typeof x === 'object' ? String(x._id || x.id || x.$oid || '') : String(x))
const firstArray = (r, keys) => (Array.isArray(r) ? r : keys.map((k) => r?.[k]).find(Array.isArray) || [])
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
const HEX_ID = /^[0-9a-f]{24}$/i

export const listFrom = (r) => firstArray(r, ['offers', 'game_offers', 'games', 'items', 'data', 'results'])

// If the server names its games in a way we cannot read (for example "low_001"), map the
// offering id (or name) to one of our games here:  { 'low_001': 'wheel', '6abf843e...': 'mighty-ring' }
export const OFFERING_MAP = {}

// Our three games, matched from whatever name/type the server gives an "offering".
export function detectGame(...parts) {
  const t = parts.flat().filter((p) => typeof p === 'string').join(' ').toLowerCase().replace(/[_\-.]+/g, ' ')
  if (!t) return null
  if (/\b(mighty|ring|rings|king|realm|realms|battle|chess|fellowship)\b/.test(t)) return 'mighty-ring'
  if (/\b(wheel|spin|spinner|spinning)\b/.test(t)) return 'wheel'
  if (/\b(run|runner|running|forest|jump|endless)\b/.test(t)) return 'runner'
  if (/\b(treasure|chest|clue|clues|hunt|dig|pirate)\b/.test(t)) return 'treasure'
  if (/\b(underwater|submarine|octopus)\b/.test(t)) return 'underwater'
  return null
}
export const GAME_NAMES = { 'mighty-ring': 'Mighty Ring', wheel: 'Wheel Picker', runner: 'Forest Run', treasure: 'Find the Treasure', underwater: 'Underwater Battle' }
export const FULL_PATH = { 'mighty-ring': '/play/mighty-ring/battle', wheel: '/play/wheel/full', runner: '/play/runner/full', treasure: '/play/treasure/full', underwater: '/play/underwater/full' }

// All text values of an object (ignores product/shop fields so a product called "Running shoes" is not read as a game).
function gameText(o, depth = 0, out = []) {
  if (!o || typeof o !== 'object' || depth > 3) return out
  for (const [k, v] of Object.entries(o)) {
    if (/^(product|shop|owner|image|created|updated)/i.test(k)) continue
    if (typeof v === 'string' && !HEX_ID.test(v)) out.push(v)
    else if (v && typeof v === 'object') gameText(v, depth + 1, out)
  }
  return out
}

const num = (v) => {
  if (typeof v === 'number') return v
  if (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v.replace('%', '')))) return Number(v.replace('%', ''))
  if (v && typeof v === 'object') return num(v.value ?? v.amount ?? v.percent ?? v.percentage)
  return NaN
}
const PRIZE_KEYS = ['prize', 'discount', 'discount_percentage', 'discount_percent', 'percentage', 'percent', 'prize_value', 'prize_amount', 'reward', 'value', 'amount']
function readPercent(o) {
  for (const k of PRIZE_KEYS) { const n = num(o[k]); if (Number.isFinite(n) && n > 0) return n }
  for (const sub of [o.offering, o.game, o.reward, o.prize]) {   // nested one level
    for (const k of PRIZE_KEYS) { const n = num(obj(sub)[k]); if (Number.isFinite(n) && n > 0) return n }
  }
  for (const [k, v] of Object.entries(o)) {                       // last resort: any key that sounds like a prize
    if (/prize|discount|percent|reward/i.test(k) && !/type|id$/i.test(k)) { const n = num(v); if (Number.isFinite(n) && n > 0) return n }
  }
  return 0
}

// Only use image values the browser can actually load (the test product has "image1.jpg", which cannot load).
export const usableImage = (u) => (typeof u === 'string' && /^(https?:\/\/|data:image\/|\/)/i.test(u) ? u : '')

// One entry of GET /game-offers/games  (the games an owner can attach to a product)
export function normalizeGame(g, i = 0) {
  const o = obj(g)
  const id = idOf(o) || (typeof g === 'string' ? g : '')
  const name = o.name || o.title || o.game_name || o.label || o.game_type || o.type || (typeof g === 'string' ? g : `Game ${i + 1}`)
  const gameId = OFFERING_MAP[id] || OFFERING_MAP[name] || detectGame(gameText(o), name)
  return { id, name: gameId ? GAME_NAMES[gameId] : String(name), gameId }
}

// One entry of GET /game-offers  or  GET /game-offers/owner
export function normalizeOffer(raw, i = 0) {
  const o = obj(raw)
  const hasObj = (x) => obj(x)._id || obj(x).id || obj(x).name
  const prod = hasObj(o.product) ? obj(o.product) : obj(o.product_details || o.product_data)
  const shop = hasObj(o.shop) ? obj(o.shop) : obj(o.shop_details || o.shop_data)
  const offeringId = idOf(o.offering_id ?? o.offering)
  const gameId = OFFERING_MAP[offeringId] || detectGame(gameText(o))
  const flag = o.is_active ?? o.active ?? o.activated ?? o.isActive
  const active = flag !== undefined ? !!flag : o.status !== undefined ? ['active', 'activated', 'enabled', true].includes(o.status) : true
  const image = [o.product_image, ...(Array.isArray(prod.images) ? prod.images : []), prod.image, ...(Array.isArray(o.images) ? o.images : [])].map(usableImage).find(Boolean) || ''
  return {
    id: idOf(o) || `offer${i}`,
    productId: idOf(o.product_id ?? o.product),
    productName: o.product_name || prod.name || '',
    productImage: image,
    shopId: idOf(o.shop_id ?? o.shop),
    shopName: o.shop_name || shop.name || '',
    category: o.category || shop.category || '',
    offeringId,
    gameId,
    gameName: gameId ? GAME_NAMES[gameId] : '',
    prizeType: o.prize_type || 'product',
    percent: readPercent(o),
    active,
  }
}
