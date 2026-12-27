import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { techApi } from './techApi'
import { useAuth } from '../auth/AuthContext'
import { t, Ico, useLoad, LoadState, ProductCard, Field, Alert } from './techUi'
import ProductModal from './ProductModal'
import './tm-addproduct.css'

// /tech/owner : the products this tech owner has listed.
export function TechOwnerHome() {
  const s = useLoad(() => techApi.ownerProducts(), [])
  const [open, setOpen] = useState(null)
  return (
    <div className={t('page')}>
      <div className={t('wrap')}>
        <div className={t('page-head')}><div><h1>My tech products</h1><p>What you have listed on the Tech Marketplace.</p></div><Link className={t('btn accent')} to="/tech/owner/new">Add product</Link></div>
        <LoadState s={s}>
          {s.data?.length > 0 && (() => { const L = s.data, bids = L.reduce((a, p) => a + (p.bidCount || 0), 0), live = L.filter((p) => p.active !== false).length; return (
            <div className={t('ostrip')}>
              <div><small>Products</small><b>{L.length}</b></div><div><small>Live</small><b>{live}</b></div><div><small>Total bids</small><b>{bids}</b></div>
            </div>) })()}
          {s.data?.length ? <div className={t('grid')}>{(s.data || []).map((p) => <ProductCard key={p.id || p.title} p={p} onOpen={setOpen} openLabel={p.bidCount ? `View details & ${p.bidCount} ${p.bidCount === 1 ? 'bid' : 'bids'}` : 'View details'} />)}</div>
            : <div className={t('empty')}><b>You have not listed anything yet.</b><p>Add your first product so tech users can find it.</p><Link className={t('btn dark sm')} to="/tech/owner/new">Add product</Link></div>}
        </LoadState>
      </div>
      {open && <ProductModal p={(s.data || []).find((x) => x.id === open.id) || open} mode="owner" onClose={() => setOpen(null)} />}
    </div>
  )
}

// /tech/owner/new : add a product.
const SAMPLE = {
  title: 'Fleet Management System', description: 'A fleet platform with vehicle tracking, automated inspections and analytics for growing businesses.',
  demo_url: 'https://demo.example.com', demo_user: 'demo@example.com', demo_pass: 'Demo12345',
}
function Preview({ f, imgs, ok }) {
  const [bad, setBad] = useState({})
  const img = imgs.find((u) => !bad[u])
  return (
    <aside className="ap-side">
      <div className="ap-prev">
        <small className="ap-cap">Live preview</small>
        <div className="ap-prev-img">
          {img ? <img src={img} alt="" onError={() => setBad((b) => ({ ...b, [img]: true }))} /> : <span><Ico name="code" size={34} /><em>Add an image link to see it here</em></span>}
          {f.demo_url && <i className="ap-demo-badge"><Ico name="eye" size={14} />Live demo</i>}
        </div>
        <div className="ap-prev-body">
          {f.category ? <span className="ap-chip">{f.category}</span> : <span className="ap-chip ghost">Category</span>}
          <h3>{f.title.trim() || 'Your product name'}</h3>
          <p>{f.description.trim() || 'A short description helps buyers understand what they get.'}</p>
        </div>
      </div>
      <div className="ap-done">
        <div><b>Listing completeness</b><span>{ok.pct}%</span></div>
        <div className="ap-bar"><i style={{ width: `${ok.pct}%` }} /></div>
        <ul>{ok.items.map(([label, on]) => <li key={label} className={on ? 'on' : ''}><Ico name="check" size={14} />{label}</li>)}</ul>
      </div>
      <div className="ap-tip"><span><Ico name="shield" size={18} /></span><p><b>Tip:</b> products with a demo link, a test login and a clear image get far more bids.</p></div>
    </aside>
  )
}

export function TechAddProduct() {
  const nav = useNavigate()
  const { auth } = useAuth()
  const [sent, setSent] = useState(null)
  const cats = useLoad(() => techApi.categories().catch(() => []), [])
  const [f, setF] = useState({ title: '', category: '', demo_url: '', demo_user: '', demo_pass: '', description: '' })
  const [imgs, setImgs] = useState([]), [imgIn, setImgIn] = useState('')
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const addImg = () => {
    const u = imgIn.trim()
    if (!u) return
    if (!/^https?:\/\//i.test(u)) return setErr('Image links must start with http:// or https://')
    setErr(''); setImgs((l) => (l.includes(u) ? l : [...l, u])); setImgIn('')
  }
  const done = [['Title', f.title.trim().length >= 3], ['Category', !!f.category], ['Description', f.description.trim().length >= 20], ['Demo link', !!f.demo_url.trim()], ['Image', imgs.length > 0]]
  const ok = { items: done, pct: Math.round((done.filter((d) => d[1]).length / done.length) * 100) }

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try {
      // The server's own example uses exactly this text: "Username: demo@example.com, Password: Demo12345"
      const creds = f.demo_user.trim() || f.demo_pass.trim() ? `Username: ${f.demo_user.trim()}, Password: ${f.demo_pass.trim()}` : ''
      const list = imgIn.trim() && /^https?:\/\//i.test(imgIn.trim()) && !imgs.includes(imgIn.trim()) ? [...imgs, imgIn.trim()] : imgs
      const body = { ...f, test_user_credentials: creds, images: list }
      setSent({ images: body.images, title: body.title.trim(), category: body.category, demo_url: body.demo_url.trim(), test_user_credentials: creds, description: body.description.trim() })
      await techApi.addProduct(body)
      nav('/tech/owner', { replace: true })
    } catch (ex) { setErr(ex.status >= 500 ? 'The server could not save this product (error 500). Check that the category is one the server knows, then try again.' : ex.message) } finally { setBusy(false) }
  }
  const fill = () => {
    setF({ ...SAMPLE, category: cats.data?.includes('Completed Solution') ? 'Completed Solution' : (cats.data?.[0] || 'Completed Solution') })
    setImgs(['https://example.com/images/product-1.png', 'https://example.com/images/product-2.png'])
  }
  return (
    <div className={t('page')}>
      <div className={t('wrap')}>
        <Link className={t('back')} to="/tech/owner"><Ico name="back" size={16} />Back to my products</Link>
        <div className="ap-head">
          <div><span className={t('kicker')}>New listing</span><h1>Add a product</h1><p>Describe your software or solution. Add a demo link and a test login so buyers can try it.</p></div>
          <button type="button" className="ap-sample" onClick={fill}>Fill with sample data</button>
        </div>
        <div className="ap-grid">
          <form className="ap-form" onSubmit={submit}>
            <section className="ap-card">
              <h2><b>01</b>Product<i /></h2>
              <Field id="ap-t" label="Title" placeholder="e.g. Fleet Management System" value={f.title} onChange={set('title')} required />
              <Field id="ap-c" label="Category" hint={!cats.data?.length && !cats.loading ? "The category list could not be loaded. The category must match one of the server's categories." : undefined}>
                {cats.data?.length ? (
                  <select id="ap-c" value={f.category} onChange={set('category')} required><option value="">Choose one</option>{cats.data.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                ) : <input id="ap-c" value={f.category} onChange={set('category')} placeholder="e.g. Completed Solution" required />}
              </Field>
              <Field id="ap-d" label="Description"><textarea id="ap-d" rows={5} placeholder="What does it do, and who is it for?" value={f.description} onChange={set('description')} required /></Field>
            </section>

            <section className="ap-card">
              <h2><b>02</b>Demo <small>optional</small><i /></h2>
              <Field id="ap-u" label="Demo link" type="url" placeholder="https://" value={f.demo_url} onChange={set('demo_url')} />
              <div className="ap-two">
                <Field id="ap-k" label="Demo username" placeholder="demo@example.com" value={f.demo_user} onChange={set('demo_user')} required={!!f.demo_pass} />
                <Field id="ap-p" label="Demo password" placeholder="Demo12345" value={f.demo_pass} onChange={set('demo_pass')} required={!!f.demo_user} />
              </div>
            </section>

            <section className="ap-card">
              <h2><b>03</b>Images<i /></h2>
              <div className={t('fld')}>
                <label htmlFor="ap-i">Image link</label>
                <div className="ap-addrow">
                  <input id="ap-i" type="url" placeholder="https://example.com/images/product-1.png" value={imgIn} onChange={(e) => setImgIn(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addImg() } }} />
                  <button type="button" className="ap-add" onClick={addImg}>Add</button>
                </div>
                <small>Use direct image links (for example ending in .png or .jpg), not web page links.</small>
              </div>
              {imgs.length > 0 && (
                <ul className="ap-thumbs">
                  {imgs.map((u, i) => (
                    <li key={u}>
                      <img src={u} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
                      <span>{i === 0 ? 'Cover' : `#${i + 1}`}</span>
                      <button type="button" aria-label="Remove image" onClick={() => setImgs((l) => l.filter((x) => x !== u))}><Ico name="x" size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <Alert>{err}</Alert>
            {err && sent && (
              <details style={{ fontSize: '.8rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Details for the developer</summary>
                <pre style={{ overflow: 'auto', whiteSpace: 'pre-wrap' }}>{`Logged in as: ${auth?.contact || '?'} (${auth?.role})\nPOST /tech/products\n${JSON.stringify(sent, null, 2)}`}</pre>
              </details>
            )}
            <div className="ap-actions">
              <Link className={t('btn')} to="/tech/owner">Cancel</Link>
              <button className={t('btn accent lg')} disabled={busy}>{busy ? 'Saving…' : 'Publish product'} <Ico name="arrow" size={18} /></button>
            </div>
          </form>
          <Preview f={f} imgs={imgs} ok={ok} />
        </div>
      </div>
    </div>
  )
}
