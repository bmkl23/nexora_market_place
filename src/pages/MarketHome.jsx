import { Link } from 'react-router-dom'
import { useParallax } from '../hooks/useParallax'
import { useCategories, useShops } from '../hooks/useShops'
import { GAMES, HERO_IMAGES } from '../market/config'
import { SHOWCASE, CATEGORY_IMG, BANNERS } from '../market/showcase'
import Stage from '../components/Stage'
import ShopCard from '../components/ShopCard'
import ShowcaseCard from '../components/ShowcaseCard'
import HeroCarousel from '../components/HeroCarousel'
import Reveal from '../components/Reveal'
import Img from '../components/Img'
import Icon from '../components/Icon'

const STEPS = [
  ['Browse', 'Pick from independent shops across every category.'],
  ['Play', 'Win a quick game to earn a discount coupon.'],
  ['Save', 'Apply your coupon at checkout and pay less.'],
]

export default function MarketHome() {
  const cats = useCategories()
  const { shops, loading, error } = useShops(cats)
  const px = useParallax()

  const slides = [
    { key: 'shop', bg: 'linear-gradient(115deg,#e9f0ff 0%,#f1e8ff 55%,#fde8f3 100%)', content: (
      <div className="hc-in hero-scene" {...px}>
        <div className="hc-text">
          <span className="mk-chip"><i /> Shop · Play · Save</span>
          <h1>Every shop in one place. Play to pay less.</h1>
          <p>Discover independent shops, then win discounts by playing short games before you check out.</p>
          <div className="hc-cta"><Link className="btn btn-filled btn-large shape-pill" to="/shops">Browse shops</Link>
            <Link className="btn btn-outline btn-large shape-pill" to="/play">Play &amp; save</Link></div>
        </div>
        <div className="hc-visual mk-stage"><Stage image={HERO_IMAGES[0]} imageMid={HERO_IMAGES[1]} chip="Win a coupon" chipSub="Play before you pay" /></div>
      </div>) },
    { key: 'play', dark: true, bg: 'linear-gradient(115deg,#0f172a 0%,#1e1b4b 60%,#3b1d5e 100%)', content: (
      <div className="hc-in">
        <div className="hc-text">
          <span className="mk-chip dark"><i /> Play &amp; Save</span>
          <h2>Win a discount before you check out.</h2>
          <p>Three quick games. Beat the computer, spin the wheel or run the forest, and the coupon lands in your wallet.</p>
          <div className="hc-cta"><Link className="btn btn-light btn-large shape-pill" to="/play">See the games</Link></div>
        </div>
        <div className="hc-visual hc-games">
          {GAMES.map((g, k) => <Link key={g.id} to={`/play/${g.id}`} className={`hc-game g${k}`}><img src={g.thumb} alt={g.name} /><b>{g.name}</b><span>Win {g.reward}</span></Link>)}
        </div>
      </div>) },
    { key: 'sell', bg: 'linear-gradient(115deg,#fff3e6 0%,#ffe6d5 55%,#ffd9d2 100%)', content: (
      <div className="hc-in">
        <div className="hc-text">
          <span className="mk-chip"><i /> For sellers</span>
          <h2>Open your shop in minutes.</h2>
          <p>Create a seller account, pick a look for your storefront, and reach shoppers who come to play and save.</p>
          <div className="hc-cta"><Link className="btn btn-filled btn-large shape-pill" to="/register">Open a shop</Link>
            <Link className="btn btn-outline btn-large shape-pill" to="/login">Log in</Link></div>
        </div>
        <div className="hc-visual hc-photo"><Img src={BANNERS.slide3} seed={5} /></div>
      </div>) },
  ]

  return (
    <>
      <div className="container hc-wrap"><HeroCarousel slides={slides} /></div>

      <div className="container sc-row">
        {SHOWCASE.map((c, k) => <ShowcaseCard key={c.category} card={c} seed={k} />)}
      </div>

      <Reveal className="container section" id="categories">
       <div className="panel">
        <div className="sec-head"><h2 className="sec-title">Shop by category</h2><Link className="mk-link" to="/shops">All shops <Icon name="arrow" size={16} /></Link></div>
        <div className="cat-rail">
          {cats.map((c, k) => (
            <Link key={c} to={`/c/${encodeURIComponent(c)}`} className="cat-round">
              <span><Img src={CATEGORY_IMG[c.toLowerCase()]} alt="" seed={k + 2} /></span><b>{c}</b>
            </Link>
          ))}
        </div>
       </div>
      </Reveal>

      <Reveal className="container section">
       <div className="panel">
        <div className="sec-head"><div><h2 className="sec-title">Featured shops</h2><p className="sec-sub">Handpicked from across the marketplace.</p></div>
          <Link className="mk-link" to="/shops">View all <Icon name="arrow" size={16} /></Link></div>
        {loading && <div className="shops-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
        {!loading && error && <div className="notice" role="alert"><b>Could not load shops.</b><p>{error}</p></div>}
        {!loading && !error && !shops.length && <div className="notice"><b>No shops yet.</b><p>Shop owners can open one in a few minutes.</p><Link className="btn btn-filled btn-small shape-pill" to="/register">Open a shop</Link></div>}
        {!loading && shops.length > 0 && <div className="shops-grid">{shops.slice(0, 6).map((s) => <ShopCard key={s.id || s._id} shop={s} />)}</div>}
       </div>
      </Reveal>

      <Reveal className="container section">
        <div className="duo">
          <Link to="/play" className="duo-tile"><Img src={BANNERS.play} seed={1} /><div><span>Play &amp; Save</span><h3>Win up to 20% off</h3><em>Play now →</em></div></Link>
          <Link to="/register" className="duo-tile"><Img src={BANNERS.sell} seed={3} /><div><span>For sellers</span><h3>Open a shop on NexOra</h3><em>Get started →</em></div></Link>
        </div>
      </Reveal>

      <Reveal className="container section">
       <div className="panel">
        <div className="head-card"><h2 className="sec-title">How it works</h2></div>
        <ol className="steps">{STEPS.map(([t, d], i) => <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
       </div>
      </Reveal>
    </>
  )
}
