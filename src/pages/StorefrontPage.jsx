import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { designsApi, shopsApi, productsApi } from '../api/client'
import { ThemeProvider, useStore, layoutVars } from '../theme/ThemeProvider'
import { SELECTED_KEY } from './ThemePicker'
import { demoContent, demoProducts } from '../content/demo'
import { normalizeProduct } from '../components/ProductCard'
import { shopId as idOf } from '../hooks/useShops'
import Icon from '../components/Icon'
import Header from '../sections/Header'
import HeroBg from '../owner/HeroBg'
import Hero from '../sections/Hero'
import Categories from '../sections/Categories'
import ProductSection from '../sections/ProductSection'
import { Promotion, Banner } from '../sections/Promo'
import Newsletter from '../sections/Newsletter'
import Footer from '../sections/Footer'
import ProductCollection from '../components/ProductCollection'
import Reveal from '../components/Reveal'
import { OwnerViewProvider } from '../owner/OwnerView'

function Recommendations({ products }) {
  const { config } = useStore()
  const r = config.home_page?.recommendations
  if (!r || r.enabled === false) return null
  return (
    <Reveal className="container section">
      {r.show_title !== false && <h2 className="sec-title">{r.title || 'Recommended for you'}</h2>}
      <ProductCollection products={products} config={{ ...r, card: r.product_card }} />
    </Reveal>
  )
}

function ScrollTopButton() {
  const { behaviour } = useStore()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600)
    window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [])
  if (!behaviour.show_scroll_to_top || !show) return null
  return <button className="totop" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Icon name="up" /></button>
}

function Storefront({ shop, products, note, preview, embed }) {
  const { config, theme, bp } = useStore()
  const [query, setQuery] = useState('')
  const content = useMemo(() => {
    const c = demoContent(shop?.name || 'Your shop')
    if (!shop) return c                                   // theme preview keeps the sample copy
    // Real shop: build the page copy from the shop and its own product photos instead of placeholders.
    const imgs = products.map((p) => p.images?.[0]).filter(Boolean)
    const about = shop.description || 'Quality products with fast delivery.'
    return {
      ...c,
      hero: { ...c.hero, title: shop.name, description: about, cta: 'Browse products', cta2: 'See what is new', chip: shop.category, chipSub: `${products.length} product${products.length === 1 ? '' : 's'}`, image: imgs[0] || null },
      categories: [],                                     // the API has no product categories, so the empty "Shop by category" row is hidden
      promotion: { title: `Why shop at ${shop.name}`, description: about, cta: 'Browse products', image: imgs[1] || imgs[0] || null },
      banner: { title: `Discover ${shop.name}`, description: about, cta: 'Browse products', image: imgs[0] || null },
    }
  }, [shop, products])
  const q = query.trim().toLowerCase()
  const shown = q ? products.filter((p) => `${p.name} ${p.code || ''} ${p.description || ''}`.toLowerCase().includes(q)) : products
  // Any call-to-action button (hero, promo, banner, "View all") scrolls to the products.
  const onMainClick = (e) => {
    const b = e.target.closest('.btn')
    if (b && !b.closest('.pcard, form')) document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }
  const hp = config.home_page || {}
  const sections = (hp.product_sections || []).filter((s) => s.enabled !== false)
  return (
    <div className="page" style={layoutVars(hp.layout, theme, bp)}
      onClickCapture={embed ? (e) => { if (e.target.closest('a,button,form')) { e.preventDefault(); e.stopPropagation() } } : undefined}>
      <div className="ambient" aria-hidden="true"><i /><i /></div>
      {!embed && <div className="mkt-strip">
        <Link to="/"><Icon name="left" size={14} /> NexOra marketplace</Link>
        <span>{preview ? 'Theme preview' : shop?.category}</span>
      </div>}
      <Header logo={content.logo} categories={content.categories} onSearch={setQuery} />
      {q && !shown.length && <div className="sample-note" role="status">No products match “{query}”.</div>}
      {note && <div className="sample-note" role="note">{note}</div>}
      <main onClick={onMainClick}>
        {shop ? <HeroBg shopId={idOf(shop)}><Hero content={content.hero} /></HeroBg> : <Hero content={content.hero} />}
        <Categories items={content.categories} />
        {shop && !products.length && <div id="products" className="container section"><div className="notice"><b>No products yet.</b><p>This shop has not published any products. Please check back soon.</p></div></div>}
        {(!shop || products.length > 0) && <div id="products" style={{ scrollMarginTop: 90 }}>{sections[0] && <ProductSection section={sections[0]} products={shown} />}</div>}
        {(hp.promotions || []).map((p, i) => <Promotion key={i} cfg={p} content={content.promotion} />)}
        {(!shop || products.length > 0) && sections.slice(1).map((s, i) => <ProductSection key={i} section={s} products={[...shown].reverse()} />)}
        {(hp.banners || []).map((b, i) => <Banner key={i} cfg={b} content={content.banner} />)}
        {(!shop || products.length > 0) && <Recommendations products={shown} />}
        <Newsletter content={content.newsletter} />
      </main>
      <div style={{ height: 'var(--section-gap)' }} />
      <Footer logo={content.logo} content={content.footer} />
      <ScrollTopButton />
    </div>
  )
}

// /shop/:category/:shopId  -> real shop.   /preview -> selected theme with sample data.
export default function StorefrontPage({ preview = false }) {
  const { category, shopId } = useParams()
  // /preview?design=ID&embed=1 renders one theme on its own, which the Create-shop popup shows inside a frame.
  const sp = new URLSearchParams(useLocation().search)
  const designParam = Number(sp.get('design')) || null
  const embed = preview && sp.get('embed') === '1'
  const [state, setState] = useState({ status: 'loading' })
  const [tick, setTick] = useState(0)
  useEffect(() => { const f = () => setTick((t) => t + 1); window.addEventListener('nexora:products', f); return () => window.removeEventListener('nexora:products', f) }, [])

  useEffect(() => {
    let live = true
    if (!tick) setState({ status: 'loading' })
    ;(async () => {
      try {
        let shop = null, design
        if (preview) {
          const id = designParam || Number(localStorage.getItem(SELECTED_KEY)) || null
          const r = id ? await designsApi.get(id) : await designsApi.list()
          design = Array.isArray(r) ? (r.find((d) => d.id === id) || r[0]) : r
        } else {
          const res = await shopsApi.byCategory(category)
          shop = (res?.shops || []).find((s) => idOf(s) === shopId)
          if (!shop) throw new Error('This shop could not be found.')
          design = await designsApi.get(shop.config_id)
        }
        const config = design?.config || design
        if (!config?.theme) throw new Error('This shop has no theme configured yet.')

        let raw = [], note = ''
        if (shop) {
          try { raw = (await productsApi.byShop(idOf(shop)))?.products || [] }
          catch (e) { note = e.status === 401 ? 'Products for this shop need a login to load right now.' : 'Could not load products.' }
        }
        const active = raw.filter((p) => p.status !== false) // status:false = hidden
        if (!active.length && !note) note = shop ? '' : 'Preview with sample products.'
        // Real shops show only their own products; sample products are used for the theme preview only.
        const products = (shop ? active : active.length ? active : demoProducts).map(normalizeProduct)
        if (live) setState({ status: 'ready', config, shop, products, note: active.length ? '' : note })
      } catch (e) { if (live) setState({ status: 'error', message: e.message }) }
    })()
    return () => { live = false }
  }, [category, shopId, preview, tick, designParam])

  if (state.status === 'loading') return <p className="picker-note center" role="status">Loading shop…</p>
  if (state.status === 'error') return (
    <div className="picker-error center" role="alert">
      <p><b>Could not load this shop.</b> {state.message}</p>
      <Link className="pbtn" to="/shops">Back to shops</Link>
    </div>
  )
  return (
    <ThemeProvider config={state.config}>
      <OwnerViewProvider shop={state.shop}>
        <Storefront shop={state.shop} products={state.products} note={state.note} preview={preview} embed={embed} />
      </OwnerViewProvider>
    </ThemeProvider>
  )
}
