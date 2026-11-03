import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { GAMES } from '../market/config'
import { readCoupons } from '../games/wallet'
import Icon from '../components/Icon'

const FULL = { 'mighty-ring': '/play/mighty-ring/battle', wheel: '/play/wheel/full', runner: '/play/runner/full' }

export function PlayHub() {
  const [n, setN] = useState(() => readCoupons().length)
  useEffect(() => { const f = () => setN(readCoupons().length); window.addEventListener('nexora:coupons', f); return () => window.removeEventListener('nexora:coupons', f) }, [])
  return (
    <div className="container section page-top">
      <div className="sec-head">
        <div><h1 className="page-title">Play &amp; Save</h1><p className="sec-sub">Win a game, earn a coupon, use it at checkout.</p></div>
        <span className="mk-chip"><i /> {n} {n === 1 ? 'coupon' : 'coupons'} won</span>
      </div>
      <div className="shops-grid">
        {GAMES.map((g) => (
          <Link key={g.id} to={`/play/${g.id}`} className="shop-card">
            <div className="shop-art"><img className="gm-shot" src={g.thumb} alt={`${g.name} screenshot`} loading="lazy" /><span className="shop-cat">{g.tag}</span></div>
            <div className="shop-body"><h3>{g.name}</h3><p>{g.blurb}</p><span className="shop-go">Play now <Icon name="arrow" size={16} /></span></div>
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
      <Link to="/play" className="mk-link back-link glass-pill">← All games</Link>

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
