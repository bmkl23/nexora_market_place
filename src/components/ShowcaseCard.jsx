import { Link } from 'react-router-dom'
import Img from './Img'

// Amazon-style card: title, 2x2 picture tiles, link. Sits over the bottom of the hero.
export default function ShowcaseCard({ card, seed = 0 }) {
  const to = `/c/${encodeURIComponent(card.category)}`
  return (
    <article className="sc">
      <h3>{card.title}</h3>
      <div className="sc-grid">
        {card.tiles.map((t, k) => (
          <Link key={t.label} to={to} className="sc-tile">
            <span className="sc-img"><Img src={t.img} alt="" seed={seed * 4 + k} /></span>
            <span>{t.label}</span>
          </Link>
        ))}
      </div>
      <Link to={to} className="sc-more">{card.more} →</Link>
    </article>
  )
}
