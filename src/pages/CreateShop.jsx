import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { designsApi, shopsApi } from '../api/client'
import { useCategories } from '../hooks/useShops'
import { SELECTED_KEY, Preview } from './ThemePicker'
import { merge } from '../config/merge'
import { DEFAULT_THEME } from '../config/defaults'
import { fontStack } from '../theme/tokens'
import './createshop-theme.css'

const OTHER = '__other__'

// Live preview of one theme: the real storefront page in a frame, scaled to fit, with a desktop / phone switch.
function ThemeFrame({ id }) {
  const box = useRef(null)
  const [mode, setMode] = useState('desktop')
  const [size, setSize] = useState({ w: 700, h: 420 })
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el); setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])
  useEffect(() => { setLoaded(false) }, [id, mode])
  const vw = mode === 'desktop' ? 1280 : 390
  const scale = mode === 'desktop' ? size.w / vw : Math.min(1, (size.h - 16) / 780)
  const vh = mode === 'desktop' ? size.h / scale : size.h / scale - 16 / scale
  return (
    <div className="ct-viewer">
      <div className="ct-tools">
        <button type="button" className={mode === 'desktop' ? 'on' : ''} onClick={() => setMode('desktop')}>Desktop</button>
        <button type="button" className={mode === 'phone' ? 'on' : ''} onClick={() => setMode('phone')}>Phone</button>
      </div>
      <div className={`ct-stage ${mode}`} ref={box}>
        {!loaded && <p className="ct-loading" role="status">Loading preview…</p>}
        <iframe key={`${id}-${mode}`} title="Theme preview" src={`/preview?design=${id}&embed=1`} onLoad={() => setLoaded(true)}
          style={{ width: vw, height: vh, transform: `scale(${scale})`, left: mode === 'phone' ? (size.w - vw * scale) / 2 : 0, top: mode === 'phone' ? 8 : 0 }} />
      </div>
    </div>
  )
}

// Theme field: shows the chosen theme as a small picture; the popup lists every theme, and picking one shows the whole shop before confirming.
function ThemeChooser({ designs, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [pick, setPick] = useState(null)       // theme being previewed (null = list view)
  useEffect(() => {
    if (!open) return
    const k = (e) => { if (e.key === 'Escape') (pick ? setPick(null) : setOpen(false)) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, pick])
  const idx = designs.findIndex((d) => d.id === Number(value))
  const cur = idx >= 0 ? designs[idx] : null
  const pickIdx = designs.findIndex((d) => d.id === pick)
  const close = () => { setOpen(false); setPick(null) }
  const openIt = () => { setPick(null); setOpen(true) }
  const confirm = () => { onChange(pick); close() }
  return (
    <div className="ct-field">
      <span className="ct-label">Theme</span>
      <button type="button" className={`ct-current ${cur ? 'has' : ''}`} onClick={openIt} disabled={!designs.length}>
        {cur ? (
          <>
            <span className="ct-thumb"><Preview config={cur.config} /></span>
            <span className="ct-meta"><b>Theme {idx + 1}</b><small>{fontStack(merge(DEFAULT_THEME, cur.config?.theme).typography.font_family).family}</small></span>
            <span className="ct-change">Change</span>
          </>
        ) : (
          <span className="ct-empty">{designs.length ? 'Choose a theme' : 'Loading themes…'}<span className="ct-change">Browse</span></span>
        )}
      </button>
      {open && (
        <div className="ct-back" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className={`ct-modal ${pick ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label="Choose a theme">
            {!pick ? (
              <>
                <div className="ct-head">
                  <div><h2>Choose your shop theme</h2><p>Tap a theme to see the whole shop with it.</p></div>
                  <button type="button" className="ct-x" aria-label="Close" onClick={close}>×</button>
                </div>
                <div className="ct-grid" role="list" aria-label="Themes">
                  {designs.map((d, i) => {
                    const on = d.id === Number(value)
                    const t = merge(DEFAULT_THEME, d.config?.theme)
                    return (
                      <button type="button" key={d.id} role="listitem" className={`ct-card ${on ? 'on' : ''}`}
                        style={{ '--tc': t.primary_color }} onClick={() => setPick(d.id)}>
                        <Preview config={d.config} />
                        <span className="ct-foot"><b>Theme {i + 1}</b><i>{on ? '✓ Current' : 'Preview'}</i></span>
                      </button>
                    )
                  })}
                </div>
                <div className="ct-actions"><button type="button" className="btn btn-medium" onClick={close}>Cancel</button></div>
              </>
            ) : (
              <>
                <div className="ct-head">
                  <div>
                    <button type="button" className="ct-back-btn" onClick={() => setPick(null)}>← All themes</button>
                    <h2>Theme {pickIdx + 1} preview</h2>
                  </div>
                  <button type="button" className="ct-x" aria-label="Close" onClick={close}>×</button>
                </div>
                <ThemeFrame id={pick} />
                <div className="ct-actions">
                  <button type="button" className="btn btn-medium" onClick={() => setPick(null)}>Choose another</button>
                  <button type="button" className="btn btn-filled btn-medium" onClick={confirm}>Use this theme</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function CreateShop() {
  const nav = useNavigate()
  const cats = useCategories()
  const [designs, setDesigns] = useState([])
  const [form, setForm] = useState({ category: '', name: '', description: '', config_id: Number(localStorage.getItem(SELECTED_KEY)) || '' })
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [custom, setCustom] = useState('')          // the owner's own category, used when "Other" is chosen

  useEffect(() => {
    designsApi.list().then((l) => setDesigns(Array.isArray(l) ? l : l?.items || l?.designs || l?.data || [])).catch(() => {})
  }, [])
  const categories = (Array.isArray(cats) ? cats : cats?.categories || []).filter((c) => c && c !== 'All')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    let category = form.category
    if (category === OTHER) {
      const c = custom.trim().replace(/\s+/g, ' ')
      if (c.length < 2 || c.length > 30) return setErr('Your category must be 2 to 30 characters.')
      if (!/^[\p{L}\p{N}][\p{L}\p{N} &'-]*$/u.test(c)) return setErr('Use letters, numbers, spaces, & or - only in a category name.')
      // reuse an existing category if it is the same word (any capitalisation), so shops do not split across "Toys" and "toys"
      category = categories.find((x) => x.toLowerCase() === c.toLowerCase()) || c.charAt(0).toUpperCase() + c.slice(1)
    }
    if (!category || !form.name.trim() || !form.config_id) return setErr('Choose a category, enter a shop name and pick a theme.')
    setSaving(true); setErr('')
    try {
      await shopsApi.add({ category, name: form.name.trim(), description: form.description.trim(), config_id: Number(form.config_id) })
      nav('/owner')
    } catch (e2) { setErr(e2.message) } finally { setSaving(false) }
  }

  return (
    <div className="container section page-top">
      <Link to="/owner" className="sec-sub">← Back to your shops</Link>
      <h1 className="page-title">Create a shop</h1>
      <form className="pm-form" onSubmit={submit} style={{ maxWidth: 480, marginTop: '1.25rem' }}>
        <label>Category
          <select value={form.category} onChange={set('category')}>
            <option value="">Select a category</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            <option value={OTHER}> Other (write my own category) </option>
          </select>
        </label>
        {form.category === OTHER && (
          <label>Your category<input value={custom} maxLength={30} onChange={(e) => { setCustom(e.target.value); setErr('') }} placeholder="e.g. Toys, Pet care, Stationery" /></label>
        )}
        <label>Shop name<input value={form.name} onChange={set('name')} placeholder="NexOra Electronics" /></label>
        <label>Description<textarea rows={3} value={form.description} onChange={set('description')} placeholder="Electronic products" /></label>
        <ThemeChooser designs={designs} value={form.config_id} onChange={(id) => { setForm((f) => ({ ...f, config_id: id })); setErr('') }} />
        {err && <p className="pm-msg err" role="alert">{err}</p>}
        <button className="btn btn-filled btn-medium" disabled={saving}>{saving ? 'Creating…' : 'Create shop'}</button>
      </form>
    </div>
  )
}
