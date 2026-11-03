import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { designsApi, shopsApi, productsApi } from '../api/client'
import { ThemeProvider, useStore, layoutVars } from '../theme/ThemeProvider'
import { SELECTED_KEY } from './ThemePicker'
import { demoContent, demoProducts } from '../content/demo'
import { normalizeProduct } from '../components/ProductCard'
import { shopId as idOf } from '../hooks/useShops'
import Icon from '../components/Icon'
import Header from '../sections/Header'
import Hero from '../sections/Hero'
import Categories from '../sections/Categories'
import ProductSection from '../sections/ProductSection'
import { Promotion, Banner } from '../sections/Promo'
import Newsletter from '../sections/Newsletter'
import Footer from '../sections/Footer'
import ProductCollection from '../components/ProductCollection'
import Reveal from '../components/Reveal'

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

function Storefront({ shop, products, note, preview }) {
  const { config, theme, bp } = useStore()
  const content = useMemo(() => demoContent(shop?.name || 'Your shop'), [shop])
  const hp = config.home_page || {}
  const sections = (hp.product_sections || []).filter((s) => s.enabled !== false)
  return (
    <div className="page" style={layoutVars(hp.layout, theme, bp)}>
      <div className="ambient" aria-hidden="true"><i /><i /></div>
      <div className="mkt-strip">
        <Link to="/"><Icon name="left" size={14} /> NexOra marketplace</Link>
        <span>{preview ? 'Theme preview' : shop?.category}</span>
      </div>
      <Header logo={content.logo} categories={content.categories} />
      {note && <div className="sample-note" role="note">{note}</div>}
      <main>
        <Hero content={content.hero} />
        <Categories items={content.categories} />
        {sections[0] && <ProductSection section={sections[0]} products={products} />}
        {(hp.promotions || []).map((p, i) => <Promotion key={i} cfg={p} content={content.promotion} />)}
        {sections.slice(1).map((s, i) => <ProductSection key={i} section={s} products={[...products].reverse()} />)}
        {(hp.banners || []).map((b, i) => <Banner key={i} cfg={b} content={content.banner} />)}
        <Recommendations products={products} />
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
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let live = true
    setState({ status: 'loading' })
    ;(async () => {
      try {
        let shop = null, design
        if (preview) {
          const id = Number(localStorage.getItem(SELECTED_KEY)) || null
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
          catch (e) { note = e.status === 401 ? 'Products for this shop need a login to load right now. Showing sample products.' : 'Could not load products. Showing sample products.' }
        }
        const active = raw.filter((p) => p.status !== false) // status:false = hidden
        if (!active.length && !note) note = shop ? 'This shop has no active products yet. Showing sample products.' : 'Preview with sample products.'
        const products = (active.length ? active : demoProducts).map(normalizeProduct)
        if (live) setState({ status: 'ready', config, shop, products, note: active.length ? '' : note })
      } catch (e) { if (live) setState({ status: 'error', message: e.message }) }
    })()
    return () => { live = false }
  }, [category, shopId, preview])

  if (state.status === 'loading') return <p className="picker-note center" role="status">Loading shop…</p>
  if (state.status === 'error') return (
    <div className="picker-error center" role="alert">
      <p><b>Could not load this shop.</b> {state.message}</p>
      <Link className="pbtn" to="/shops">Back to shops</Link>
    </div>
  )
  return (
    <ThemeProvider config={state.config}>
      <Storefront shop={state.shop} products={state.products} note={state.note} preview={preview} />
    </ThemeProvider>
  )
}
