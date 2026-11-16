import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePublicOffers } from './useOffers'
import { rememberOffer } from './useWinCoupon'
import { FULL_PATH, GAME_NAMES } from './normalize'
import { GAMES } from '../market/config'
import Icon from '../components/Icon'
import './offers.css'

const thumb = (id) => GAMES.find((g) => g.id === id)?.thumb

// /play/offers -> every active game offer from every shop: product, shop, game and the prize you can win.
export default function OffersPage() {
  const { loading, offers: all, raw, error } = usePublicOffers()
  const nav = useNavigate()
  const [game, setGame] = useState('all')
  // One offer per product (the newest one wins), so a product never shows up twice.
  // Offers whose product has no photo are placeholder/dummy listings, so they are not shown to shoppers.
  const offers = useMemo(() => [...new Map(all.filter((o) => o.productImage).map((o) => [o.productId || o.id, o])).values()], [all])
  const debug = /[?&]debug=1/.test(window.location.search)
  const shown = useMemo(() => (game === 'all' ? offers : offers.filter((o) => o.gameId === game)), [offers, game])

  const play = (o) => {
    rememberOffer(o)
    nav(`${o.gameId ? FULL_PATH[o.gameId] : '/play/games'}?offer=${encodeURIComponent(o.id)}`)
  }

  return (
    <div className="container section page-top">
      <Link to="/play" className="mk-link back-link glass-pill">← Play &amp; Save</Link>
      <div className="sec-head">
        <div><h1 className="page-title">Available Game Offers</h1><p className="sec-sub">Win the game, get the discount on that product.</p></div>
      </div>

      <div className="of-filters" role="tablist" aria-label="Filter by game">
        {[['all', 'All games'], ...Object.entries(GAME_NAMES)].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={game === id} className={game === id ? 'on' : ''} onClick={() => setGame(id)}>{label}</button>
        ))}
      </div>

      {loading && <div className="shops-grid">{[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}</div>}
      {error && <div className="notice" role="alert"><b>Could not load game offers.</b><p>{error}</p></div>}
      {!loading && !error && !shown.length && (
        <div className="notice"><b>No game offers right now.</b><p>{game === 'all' ? 'Shop owners have not switched any offers on yet.' : 'No offers for this game yet.'}</p>
          <Link className="btn btn-outline btn-small shape-pill" to="/play/games">Play games instead</Link></div>
      )}
      {shown.length > 0 && (
        <div className="shops-grid">
          {shown.map((o) => (
            <article key={o.id} className="of-card">
              <div className="of-art">
                <img src={o.productImage || thumb(o.gameId) || '/games/ring-icon.jpg'} alt={o.productName || 'Product'} loading="lazy"
                  onError={(e) => { const f = thumb(o.gameId) || '/games/ring-icon.jpg'; if (!e.currentTarget.src.endsWith(f)) e.currentTarget.src = f }} />
                <span className="of-game">{o.gameName || 'Game offer'}</span>
                {o.percent > 0 && <span className="of-prize">{o.percent}% off</span>}
              </div>
              <div className="of-body">
                <h3>{o.productName || 'Product'}</h3>
                <p>{o.shopName ? `from ${o.shopName}` : 'Shop offer'}{o.category ? ` · ${o.category}` : ''}</p>
                <button type="button" className="gs-play of-play" onClick={() => play(o)}>Play to win <Icon name="arrow" size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      {debug && <details className="mp-debug" open><summary>Raw API data (debug)</summary><pre>{JSON.stringify(raw, null, 2)}</pre></details>}
    </div>
  )
}
