import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { designsApi, shopsApi } from '../api/client'
import { useCategories } from '../hooks/useShops'
import { SELECTED_KEY } from './ThemePicker'

const OTHER = '__other__'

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
        <label>Theme
          <select value={form.config_id} onChange={set('config_id')}>
            <option value="">Select a theme</option>
            {designs.map((d) => <option key={d.id} value={d.id}>Theme {d.id}</option>)}
          </select>
        </label>
        {err && <p className="pm-msg err" role="alert">{err}</p>}
        <button className="btn btn-filled btn-medium" disabled={saving}>{saving ? 'Creating…' : 'Create shop'}</button>
      </form>
    </div>
  )
}
