import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { techApi } from './techApi'
import { useAuth } from '../auth/AuthContext'
import { t, Ico, useLoad, LoadState, ProductCard, Field, Alert } from './techUi'
import ProductModal from './ProductModal'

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
export function TechAddProduct() {
  const nav = useNavigate()
  const { auth } = useAuth()
  const [sent, setSent] = useState(null)
  const cats = useLoad(() => techApi.categories().catch(() => []), [])
  const [f, setF] = useState({ title: '', category: '', demo_url: '', demo_user: '', demo_pass: '', description: '', images: '' })
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try {
      // The server's own example uses exactly this text: "Username: demo@example.com, Password: Demo12345"
      const creds = f.demo_user.trim() || f.demo_pass.trim() ? `Username: ${f.demo_user.trim()}, Password: ${f.demo_pass.trim()}` : ''
      const body = { ...f, test_user_credentials: creds, images: f.images.split('\n').map((x) => x.trim()).filter(Boolean) }
      setSent({ images: body.images, title: body.title.trim(), category: body.category, demo_url: body.demo_url.trim(), test_user_credentials: creds, description: body.description.trim() })
      await techApi.addProduct(body)
      nav('/tech/owner', { replace: true })
    } catch (ex) { setErr(ex.status >= 500 ? 'The server could not save this product (error 500). Check that the category is one the server knows, then try again.' : ex.message) } finally { setBusy(false) }
  }
  return (
    <div className={t('page')}>
      <form className={t('formcard')} onSubmit={submit}>
        <h1>Add a product</h1>
        <p className={t('sub')}>Describe your software or solution. Add a demo link and a test login so buyers can try it.</p>
        <div><button type="button" className={t('btn sm')} onClick={() => setF({
          title: 'AI-Powered Fleet Management System', category: cats.data?.includes('Completed Solution') ? 'Completed Solution' : (cats.data?.[0] || 'Completed Solution'),
          description: 'An intelligent fleet management platform with vehicle tracking, automated inspections, and AI-powered analytics.',
          demo_url: 'https://demo.example.com', demo_user: 'demo@example.com', demo_pass: 'Demo12345',
          images: 'https://example.com/images/product-1.png\nhttps://example.com/images/product-2.png' })}>Fill with sample data</button></div>
        <fieldset className={t('fieldset')}>
          <legend>Product</legend>
          <Field id="ap-t" label="Title" value={f.title} onChange={set('title')} required />
          <Field id="ap-c" label="Category" hint={!cats.data?.length && !cats.loading ? "The category list could not be loaded. The category must match one of the server's categories." : undefined}>
            {cats.data?.length ? (
              <select id="ap-c" value={f.category} onChange={set('category')} required><option value="">Choose one</option>{cats.data.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            ) : <input id="ap-c" value={f.category} onChange={set('category')} placeholder="e.g. Completed Solution" required />}
          </Field>
          <Field id="ap-d" label="Description"><textarea id="ap-d" rows={4} value={f.description} onChange={set('description')} required /></Field>
        </fieldset>
        <fieldset className={t('fieldset')}>
          <legend>Demo (optional)</legend>
          <Field id="ap-u" label="Demo link" type="url" placeholder="https://" value={f.demo_url} onChange={set('demo_url')} />
          <div className={t('row2')}>
            <Field id="ap-k" label="Demo username" placeholder="demo@example.com" value={f.demo_user} onChange={set('demo_user')} required={!!f.demo_pass} />
            <Field id="ap-p" label="Demo password" placeholder="Demo12345" value={f.demo_pass} onChange={set('demo_pass')} required={!!f.demo_user} />
          </div>
        </fieldset>
        <fieldset className={t('fieldset')}>
          <legend>Images</legend>
          <Field id="ap-i" label="Image links (one per line)" hint="Use direct image links (for example ending in .png or .jpg), not web page links."><textarea id="ap-i" rows={3} placeholder="https://example.com/images/product-1.png" value={f.images} onChange={set('images')} /></Field>
        </fieldset>
        <Alert>{err}</Alert>
        {err && sent && (
          <details style={{ fontSize: '.8rem' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Details for the developer</summary>
            <pre style={{ overflow: 'auto', whiteSpace: 'pre-wrap' }}>{`Logged in as: ${auth?.contact || '?'} (${auth?.role})\nPOST /tech/products\n${JSON.stringify(sent, null, 2)}`}</pre>
          </details>
        )}
        <button className={t('btn dark lg block')} disabled={busy}>{busy ? 'Saving…' : 'Add product'}</button>
      </form>
    </div>
  )
}
