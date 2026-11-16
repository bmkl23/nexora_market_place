import { useCallback, useEffect, useRef, useState } from 'react'
import { productsApi, gameOffersApi } from '../api/client'
import { useOwnerOffers } from '../offers/useOffers'
import { usableImage } from '../offers/normalize'
import { GAMES } from '../market/config'
import { useShopBg, setShopBg } from './shopBg'
import './owner.css'

const pid = (p) => p._id || p.id
const hidden = (p) => p.status === false          // status:false = hidden
const EMPTY = { name: '', code: '', description: '' }
const MAX_IMAGES = 4
const gameThumb = (gameId) => GAMES.find((g) => g.id === gameId)?.thumb

// Shrinks a photo from the PC to a small JPEG (data URL) so it is light enough to store as text.
async function fileToDataUrl(file, max = 900, quality = 0.82) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', quality)
  } finally { URL.revokeObjectURL(url) }
}

const Ico = ({ d, size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
const I = {
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  pad: <><path d="M7 8h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L14.6 14H9.4l-1 .8A3 3 0 0 1 3 13v-1a4 4 0 0 1 4-4Z" /><path d="M8 10.5v2M7 11.5h2" /><circle cx="15.5" cy="11" r=".6" /><circle cx="17" cy="12.5" r=".6" /></>,
  eye: <><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeoff: <><path d="M3 3l18 18" /><path d="M10.6 5.6A9.8 9.8 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a17 17 0 0 1-3.3 4M6.3 7.3A16.6 16.6 0 0 0 2 12s3.6 6.5 10 6.5a9.6 9.6 0 0 0 3.7-.7" /></>,
  img: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m21 16-5-5-8 8" /></>,
  back: <path d="m15 5-7 7 7 7" />,
}

function Switch({ on, busy, onChange, label }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={busy} className={`mp-switch ${on ? 'on' : ''}`} onClick={onChange}><i /></button>
}

/* One product, as shoppers see it (photo, name) but with owner actions instead of "Add to cart".
   The card flips over to edit its game offer. */
function ProductTile({ p, shopId, off }) {
  const id = pid(p)
  const [flip, setFlip] = useState(false)
  const [busy, setBusy] = useState(null)
  const [msg, setMsg] = useState(null)
  const [gameId, setGameId] = useState('')
  const [percent, setPercent] = useState(10)
  const mine = off.offers.filter((o) => o.productId === id)
  const live = mine.filter((o) => o.active)
  const paused = mine.filter((o) => !o.active)
  const img = (p.images || []).map(usableImage).find(Boolean)

  const run = async (key, fn) => { setBusy(key); setMsg(null); try { await fn(); await off.reload() } catch (e) { setMsg(e.message) } finally { setBusy(null) } }
  const toggleVisible = () => run('vis', () => (hidden(p) ? productsApi.activate(id, shopId) : productsApi.hide(id, shopId)).then(() => off.onProductsChanged?.()))
  const create = (e) => {
    e.preventDefault()
    if (!gameId) return setMsg('Pick a game first.')
    run('add', async () => {
      for (const o of live) await gameOffersApi.deactivate(o.id)       // one live offer per product
      await gameOffersApi.create({ product_id: id, offering_id: gameId, shop_id: shopId, prize: Number(percent) })
      setGameId('')
    })
  }

  return (
    <article className={`mp-tile ${flip ? 'flip' : ''} ${hidden(p) ? 'is-hidden' : ''}`}>
      <div className="mp-face front">
        <div className="mp-photo">
          {img ? <img src={img} alt={p.name} loading="lazy" /> : <span><Ico d={I.img} size={30} /></span>}
          <b className={`mp-state ${hidden(p) ? 'off' : 'on'}`}>{hidden(p) ? 'Hidden' : 'Live'}</b>
          {live[0] && <b className="mp-offer-chip">{live[0].gameName || 'Game'} · {live[0].percent}% off</b>}
        </div>
        <div className="mp-meta"><h3>{p.name}</h3><small>{p.code}</small></div>
        <div className="mp-actions">
          <button type="button" className="mp-btn ghost" disabled={busy === 'vis'} onClick={toggleVisible}>
            <Ico d={hidden(p) ? I.eye : I.eyeoff} size={16} />{busy === 'vis' ? '…' : hidden(p) ? 'Show' : 'Hide'}
          </button>
          <button type="button" className="mp-btn primary" onClick={() => setFlip(true)}><Ico d={I.pad} size={16} />Game offer</button>
        </div>
      </div>

      <div className="mp-face back" aria-hidden={!flip}>
        <div className="mp-back-head">
          <button type="button" className="mp-iconbtn" aria-label="Back to product" onClick={() => setFlip(false)}><Ico d={I.back} size={16} /></button>
          <div><h4>Game offer</h4><small>{p.name}</small></div>
        </div>

        {off.loading && <p className="mp-note">Loading…</p>}
        {off.error && <p className="mp-err">{off.error}</p>}

        {live.map((o) => (
          <div className="mp-live" key={o.id}>
            {gameThumb(o.gameId) && <img src={gameThumb(o.gameId)} alt="" />}
            <div><b>{o.gameName || 'Game'}</b><span>{o.percent}% off for the winner</span></div>
            <Switch on label={`Switch off ${o.gameName}`} busy={busy === o.id} onChange={() => run(o.id, () => gameOffersApi.deactivate(o.id))} />
          </div>
        ))}
        {live.length > 1 && <p className="mp-err">A product can have one live offer. Switch the extra ones off.</p>}

        {!live.length && !off.loading && (
          <form className="mp-offer-form" onSubmit={create}>
            <div className="mp-games" role="radiogroup" aria-label="Game">
              {GAMES.map((gm) => {
                const g = off.games.find((x) => x.gameId === gm.id)
                return (
                  <button key={gm.id} type="button" role="radio" aria-checked={!!g && gameId === g.id} disabled={!g} title={g ? '' : 'Not enabled for your shop yet'} className={g && gameId === g.id ? 'on' : ''} onClick={() => { setGameId(g.id); setMsg(null) }}>
                    <img src={gm.thumb} alt="" /><small>{gm.name}</small>{!g && <em>Not enabled</em>}
                  </button>
                )
              })}
              {!off.games.length && <p className="mp-note" style={{ gridColumn: '1/-1' }}>{off.gamesError || 'No games are enabled for your shop yet.'}</p>}
            </div>
            <label className="mp-range">Discount for the winner <b>{percent}%</b>
              <input type="range" min="5" max="50" step="5" value={percent} onChange={(e) => setPercent(e.target.value)} />
            </label>
            <button className="mp-btn primary wide" disabled={busy === 'add'}>{busy === 'add' ? 'Saving…' : 'Go live'}</button>
          </form>
        )}

        {!live.length && paused.length > 0 && (
          <div className="mp-paused"><small>Switched off</small>
            {paused.slice(-2).map((o) => (
              <div key={o.id}><span>{o.gameName || 'Game'} · {o.percent}% off</span>
                <button type="button" className="mp-link" disabled={busy === o.id} onClick={() => run(o.id, () => gameOffersApi.activate(o.id))}>Turn on</button></div>
            ))}
          </div>
        )}
        {msg && <p className="mp-err" role="alert">{msg}</p>}
      </div>
    </article>
  )
}

function Composer({ shopId, onDone }) {
  const [form, setForm] = useState(EMPTY)
  const [images, setImages] = useState([])
  const [link, setLink] = useState('')
  const [processing, setProcessing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const fileRef = useRef(null)
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setMsg(null) }

  async function addFiles(list) {
    const files = [...list].filter((f) => f.type.startsWith('image/'))
    if (!files.length) return
    const room = MAX_IMAGES - images.length
    if (room <= 0) return setMsg(`You can add up to ${MAX_IMAGES} photos.`)
    setProcessing(true); setMsg(null)
    try { const done = await Promise.all(files.slice(0, room).map((f) => fileToDataUrl(f))); setImages((a) => [...a, ...done]) }
    catch { setMsg('One of the photos could not be read.') }
    finally { setProcessing(false); if (fileRef.current) fileRef.current.value = '' }
  }
  const addLink = () => {
    const u = link.trim()
    if (!/^https?:\/\//i.test(u)) return setMsg('Enter a full link starting with http:// or https://')
    if (images.length >= MAX_IMAGES) return setMsg(`You can add up to ${MAX_IMAGES} photos.`)
    setImages((a) => [...a, u]); setLink(''); setMsg(null)
  }
  async function submit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.code.trim()) return setMsg('Name and code are required.')
    setSaving(true); setMsg(null)
    try {
      await productsApi.add(shopId, { name: form.name.trim(), code: form.code.trim(), description: form.description.trim(), images })
      setForm(EMPTY); setImages([]); onDone()
    } catch (err) { setMsg(err.message) } finally { setSaving(false) }
  }

  return (
    <form className="mp-composer" onSubmit={submit}>
      <div className="mp-fields">
        <label>Name<input value={form.name} onChange={set('name')} placeholder="Product name" /></label>
        <label>Code<input value={form.code} onChange={set('code')} placeholder="Unique product code" /></label>
        <label className="wide">Description<textarea rows={2} value={form.description} onChange={set('description')} placeholder="Describe the product" /></label>
      </div>
      <div className="mp-photos">
        <div className="mp-previews">
          {images.map((u, i) => <div key={i} className="mp-thumb"><img src={u} alt="" /><button type="button" aria-label="Remove photo" onClick={() => setImages((a) => a.filter((_, x) => x !== i))}>×</button></div>)}
          {images.length < MAX_IMAGES && <button type="button" className="mp-drop" disabled={processing} onClick={() => fileRef.current?.click()}><Ico d={I.img} size={22} /><span>{processing ? 'Working…' : 'Add photos'}</span></button>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
        <div className="mp-linkrow">
          <input value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())} placeholder="…or paste an image link" />
          <button type="button" className="mp-btn ghost" onClick={addLink}>Add</button>
        </div>
      </div>
      {msg && <p className="mp-err" role="alert">{msg}</p>}
      <div className="mp-composer-foot"><button className="mp-btn primary" disabled={saving || processing}>{saving ? 'Saving…' : 'Publish product'}</button></div>
    </form>
  )
}

// Everything an owner does for one shop, in one place: products, photos, hide/show and game offers.
export default function ManagePanel({ shop, shopId, onClose }) {
  const [list, setList] = useState({ loading: true, items: [], error: '' })
  const [adding, setAdding] = useState(false)
  const off = useOwnerOffers()
  const bg = useShopBg(shopId)
  const bgRef = useRef(null)
  const [bgMsg, setBgMsg] = useState('')
  const pickBg = async (f) => {
    if (!f) return
    setBgMsg('')
    try { setShopBg(shopId, await fileToDataUrl(f, 1600, 0.78)) } catch (e) { setBgMsg(e.message || 'Could not use that image.') }
    if (bgRef.current) bgRef.current.value = ''
  }

  const load = useCallback(async () => {
    try {
      const res = await productsApi.byShop(shopId)
      setList({ loading: false, items: Array.isArray(res) ? res : res?.products || [], error: '' })
    } catch (e) { setList({ loading: false, items: [], error: e.message }) }
  }, [shopId])
  useEffect(() => { load() }, [load])
  off.onProductsChanged = load

  const liveOffers = off.offers.filter((o) => o.active && list.items.some((p) => pid(p) === o.productId)).length
  const debug = typeof location !== 'undefined' && /[?&]debug=1/.test(location.search)

  return (
    <div className="mp">
      <header className="mp-head">
        <div>
          <span className="mp-eyebrow">{shop?.category || 'Your shop'}</span>
          <h2>{shop?.name || 'Manage shop'}</h2>
          <p>{list.items.length} product{list.items.length === 1 ? '' : 's'} · {liveOffers} live game offer{liveOffers === 1 ? '' : 's'}</p>
        </div>
        <div className="mp-head-actions">
          <button type="button" className="mp-btn ghost" onClick={() => bgRef.current?.click()}><Ico d={I.img} size={16} />{bg ? 'Change background' : 'Shop background'}</button>
          {bg && <button type="button" className="mp-btn ghost" onClick={() => setShopBg(shopId, '')}>Remove</button>}
          <input ref={bgRef} type="file" accept="image/*" hidden onChange={(e) => pickBg(e.target.files?.[0])} />
          <button type="button" className="mp-btn primary" onClick={() => setAdding((a) => !a)}><Ico d={adding ? I.close : I.plus} size={16} />{adding ? 'Close' : 'Add product'}</button>
          {onClose && <button type="button" className="mp-iconbtn big" aria-label="Close" onClick={onClose}><Ico d={I.close} /></button>}
        </div>
      </header>

      {bgMsg && <p className="mp-err" role="alert">{bgMsg}</p>}
      {adding && <Composer shopId={shopId} onDone={() => { setAdding(false); load() }} />}

      {list.loading && <div className="mp-grid">{[0, 1, 2].map((i) => <div key={i} className="mp-skel" />)}</div>}
      {list.error && <p className="mp-err" role="alert">Could not load products. {list.error}</p>}
      {!list.loading && !list.error && !list.items.length && (
        <div className="mp-empty"><b>No products yet.</b><span>Press Add product to publish your first one.</span></div>
      )}
      <div className="mp-grid">
        {list.items.map((p) => <ProductTile key={pid(p)} p={p} shopId={shopId} off={off} />)}
      </div>
      {debug && <details className="mp-debug" open><summary>Raw API data (debug)</summary><pre>{JSON.stringify({ games: off.rawGames, ownerOffers: off.offers }, null, 2)}</pre></details>}
    </div>
  )
}
