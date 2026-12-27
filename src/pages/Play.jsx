import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { GAMES } from '../market/config'
import { readCoupons } from '../games/wallet'
import Icon from '../components/Icon'
import Model3D from '../offers/Model3D'

const FULL = { 'mighty-ring': '/play/mighty-ring/battle', wheel: '/play/wheel/full', runner: '/play/runner/full', treasure: '/play/treasure/full', underwater: '/play/underwater/full' }

// /play  -> the Game Hub landing page (hero, how it works, two ways to play, marketplace link, game row)
import './hub.css'

function Squiggle() {
  return <svg className="hb-squig" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9 C 40 1, 70 15, 110 7 S 190 2, 230 9 S 280 6, 298 5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></svg>
}
function Spark({ className = '' }) {
  return <svg className={`hb-spark ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c.7 6.3 4.7 10.3 11 11-6.3.7-10.3 4.7-11 11-.7-6.3-4.7-10.3-11-11C7.3 11.3 11.3 7.3 12 1Z" fill="currentColor" /></svg>
}
const I = {
  pad: <><rect x="3" y="7" width="18" height="11" rx="5" /><path d="M8 10.5v4M6 12.5h4" /><circle cx="15.5" cy="11.5" r=".8" fill="currentColor" /><circle cx="17.5" cy="13.5" r=".8" fill="currentColor" /></>,
  cup: <><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7" /></>,
  bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  ticket: <><path d="M4 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v1h16v-1a2 2 0 0 1 0-4v0a2 2 0 0 0 0-4V7H4v1Z" /><path d="M10 9v6" strokeDasharray="1.5 2" /></>,
  bolt: <path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z" />,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18v-2.5H3zM12 6.5V20M12 6.5C10 3 6.5 4 7.5 6.2c.4.3 2.5.3 4.5.3 2 0 4.1 0 4.5-.3C17.5 4 14 3 12 6.5Z" /></>,
  spark: <path d="M12 3c.6 5.4 3.6 8.4 9 9-5.4.6-8.4 3.6-9 9-.6-5.4-3.6-8.4-9-9 5.4-.6 8.4-3.6 9-9Z" />,
}
function Ic({ n, size = 22 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[n]}</svg>
}
const Out = () => <Icon name="arrow" size={15} />

export function PlayHub() {
  return (
    <div className="hb container page-top">
      <nav className="hb-crumb" aria-label="Breadcrumb"><Link to="/">NexOra</Link><span>&rsaquo;</span><b>Game Hub</b></nav>

      <section className="hb-hero">
        <div className="hb-hero-text">
          <span className="hb-eyebrow"><Spark /> Not your ordinary shopping trip</span>
          <h1>A little play.<br />A <em>lot to gain.<Squiggle /></em></h1>
          <p>Good times meet great finds. Play a game, win a coupon, and make your next checkout a little sweeter.</p>
          <div className="hb-hero-cta">
            <Link to="/play/games" className="hb-btn hb-btn-dark"><Ic n="pad" size={18} /> Let&rsquo;s play <Icon name="arrow" size={16} /></Link>
          </div>
          <small className="hb-free"><Ic n="bolt" size={14} /> Free to play. Real rewards. All good vibes.</small>
        </div>
        <div className="hb-hero-art" aria-hidden="true">
          <img src="/hub/hero-controller.png" alt="" />
          <div className="hb-float"><span><Ic n="ticket" size={22} /></span><div><small>Good play pays off</small><b>Your next win awaits!</b></div><Spark className="hb-float-spark" /></div>
        </div>
      </section>

      <section className="hb-steps">
        <div className="hb-steps-lead"><small>The fun part?</small><h2>It&rsquo;s as easy as 1, 2, 3.</h2></div>
        {[['pad', 'Play a game', 'Find your kind of fun.', 'lav'], ['cup', 'Win a coupon', 'A little victory, a real reward.', 'peach'], ['bag', 'Shop for less', 'Put your winnings to work.', 'mint']].map(([ic, t, d, c], i) => (
          <div key={t} className="hb-step"><span className={`hb-step-ic ${c}`}><Ic n={ic} /></span><div><b>{String(i + 1).padStart(2, '0')}. {t}</b><small>{d}</small></div></div>
        ))}
      </section>

      <div className="hb-head">
        <div><small>Let the good times begin</small><h2>Two ways to make your day.</h2></div>
      </div>

      <div className="hb-two">
        <article className="hb-card mint">
          <div className="hb-card-top"><span><i /> The play zone</span><em>01 /</em></div>
          <div className="hb-card-art"><img src="/hub/play-controller.png" alt="" /><span className="hb-chip l"><Ic n="pad" size={15} /> A little friendly competition</span></div>
          <h3>Big fun. Little victories.</h3>
          <p>Spin, explore, race, repeat. From Mighty Ring to Underwater Battle, there&rsquo;s a game with your name on it.</p>
          <div className="hb-card-foot"><Link to="/play/games" className="hb-btn hb-btn-dark">Explore games <Out /></Link><small>{GAMES.length} games. Endless good times.</small></div>
        </article>
        <article className="hb-card peach">
          <div className="hb-card-top"><span className="v"><i /> The reward corner</span><em>02 /</em></div>
          <div className="hb-card-art"><img src="/hub/reward-gift.png" alt="" /><span className="hb-chip r"><Ic n="gift" size={15} /> Something good is inside</span></div>
          <h3>Play your way to a deal.</h3>
          <p>Your favorite shops, with a playful twist. Take on a shop&rsquo;s challenge and unlock a little extra off.</p>
          <div className="hb-card-foot"><Link to="/play/offers" className="hb-btn hb-btn-dark">Discover offers <Out /></Link><small>A win worth shopping for.</small></div>
        </article>
      </div>

      <Link to="/shops" className="hb-market">
        <span className="hb-market-ic"><Ic n="spark" size={26} /></span>
        <div><b>A marketplace. With a playful side.</b><small>Many shops. Great finds. One happy place to explore.</small></div>
        <em>Meet the marketplace <Icon name="arrow" size={16} /></em>
        <Spark className="hb-market-spark" />
      </Link>

      <div className="hb-head slim"><div><small>Jump right in</small><h2>Pick a game.</h2></div><Link to="/play/games" className="hb-link">All games <Icon name="arrow" size={15} /></Link></div>
      <div className="hb-row">
        {GAMES.map((g) => (
          <Link key={g.id} to={`/play/${g.id}`} className="hb-game">
            <div className="hb-game-img"><img src={g.thumb} alt="" loading="lazy" /><span>Win {g.reward}</span></div>
            <b>{g.name}</b><small>{g.genre}</small>
          </Link>
        ))}
      </div>
    </div>
  )
}

// /play/games -> the normal game list
export function GamesHub() {
  return (
    <div className="hb container page-top">
      <nav className="hb-crumb" aria-label="Breadcrumb"><Link to="/">NexOra</Link><span>&rsaquo;</span><Link to="/play">Game Hub</Link><span>&rsaquo;</span><b>Games</b></nav>
      <div className="hb-head"><div><small>Free to play</small><h2>Pick a game. Win a coupon.</h2></div></div>
      <div className="hb-grid">
        {GAMES.map((g) => (
          <Link key={g.id} to={`/play/${g.id}`} className="hb-gcard" style={{ '--t': g.tint }}>
            <div className="hb-gcard-img"><img src={g.thumb} alt={`${g.name} screenshot`} loading="lazy" /><span className="hb-tag">{g.tag}</span><span className="hb-win">Win {g.reward}</span></div>
            <div className="hb-gcard-body"><h3>{g.name}</h3><p>{g.blurb}</p><span className="hb-play">Play now <Icon name="arrow" size={15} /></span></div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function GamePage() {
  const { id } = useParams()
  const game = GAMES.find((g) => g.id === id), navigate = useNavigate()
  const [zoom, setZoom] = useState(null)
  const strip = useRef(null)
  useEffect(() => { setZoom(null) }, [id])
  if (!game || !FULL[id]) return <Navigate to="/play" replace />
  const others = GAMES.filter((g) => g.id !== id)
  const start = () => navigate(FULL[id])
  const scroll = () => strip.current?.scrollBy({ left: strip.current.clientWidth * 0.8, behavior: 'smooth' })

  return (
    <div className="container section page-top gs">
      <Link to="/play/games" className="mk-link back-link glass-pill">← All games</Link>

      <section className="gs-hero" style={{ '--gs-tint': game.tint, '--gs-bg': game.heroBg || game.tint }}>
        <div className="gs-hero-img" style={{ backgroundImage: `url(${game.hero})`, backgroundSize: game.heroFit || 'cover' }} aria-hidden="true" />
        <div className="gs-hero-body">
          <img className="gs-icon" src={game.icon} alt="" />
          <div className="gs-head">
            <h1>{game.name}</h1>
            <span className="gs-pub">NexOra Games</span>
            <div className="gs-meta"><span>{game.genre}</span><span>Free to play</span><span>Win {game.reward}</span></div>
          </div>
          <p className="gs-about">{game.about}</p>
          <div className="gs-cta">
            <button type="button" className="gs-play" onClick={start}>Play</button>
            <span className="gs-reward">Win a coupon · saved to your wallet</span>
          </div>
        </div>
      </section>


      <div className="gs-grid">
        <section className="gs-card">
          <header><h2>Screenshots</h2>{game.shots.length > 1 && <button type="button" aria-label="Scroll screenshots" onClick={scroll}>›</button>}</header>
          <div className="gs-strip" ref={strip}>
            {game.shots.map((u, i) => <button type="button" key={u} onClick={() => setZoom(u)} aria-label={`Open screenshot ${i + 1}`}><img src={u} alt={`${game.name} screenshot ${i + 1}`} loading="lazy" style={game.heroFit ? { objectFit: game.heroFit, background: game.heroBg } : undefined} /></button>)}
          </div>
        </section>
        <aside className="gs-side">
          <h2>Discover more <span>›</span></h2>
          {others.map((g) => (
            <Link key={g.id} to={`/play/${g.id}`} className="gs-row">
              <img src={g.icon} alt="" /><div><b>{g.name}</b><small>{g.genre}</small></div><em>Free</em>
            </Link>
          ))}
        </aside>
      </div>

      {zoom && <div className="gs-zoom" role="dialog" aria-label="Screenshot" onClick={() => setZoom(null)}><img src={zoom} alt="" /></div>}
    </div>
  )
}
