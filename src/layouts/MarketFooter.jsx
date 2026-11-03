import { Link } from 'react-router-dom'
import { CONTACT } from '../market/config'
import { useCategories } from '../hooks/useShops'
import Icon from '../components/Icon'
import FooterMap from '../components/FooterMap'

const ITEMS = [
  { key: 'phone', icon: 'phone', label: 'Mobile', value: CONTACT.phone, href: `tel:+${CONTACT.whatsapp}` },
  { key: 'whatsapp', icon: 'whatsapp', label: 'WhatsApp', value: 'Chat with us', href: `https://wa.me/${CONTACT.whatsapp}`, ext: true },
  { key: 'mail', icon: 'mail', label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { key: 'linkedin', icon: 'linkedin', label: 'LinkedIn', value: 'NexOra on LinkedIn', href: CONTACT.linkedin, ext: true },
  { key: 'pin', icon: 'pin', label: 'Address', value: CONTACT.address },
  { key: 'clock', icon: 'clock', label: 'Support hours', value: CONTACT.hours },
]

export default function MarketFooter() {
  const cats = useCategories()
  const year = new Date().getFullYear()
  return (
    <footer className="footer mk-footer" id="contact">
      <div className="container">
        <div className="footer-grid mk-foot-grid">
          <div className="footer-brand">
            <span className="logo"><span className="logo-mark" aria-hidden="true" />NexOra</span>
            <p>One marketplace for many shops. Play games, win discounts, shop for less.</p>
          </div>
          <div><h4>Shop</h4><ul className="plain"><li><Link to="/shops">All shops</Link></li>
            {cats.slice(0, 3).map((c) => <li key={c}><Link to={`/c/${encodeURIComponent(c)}`}>{c}</Link></li>)}
            <li><Link to="/cart">Cart</Link></li></ul></div>
          <div><h4>Play</h4><ul className="plain"><li><Link to="/play">Games</Link></li></ul></div>
          <div><h4>Sellers</h4><ul className="plain"><li><Link to="/register">Open a shop</Link></li><li><Link to="/login">Log in</Link></li></ul></div>
        </div>

        <div className="mk-contact">
          <div>
            <h4>Contact us</h4>
            <ul className="mk-contact-list">
              {ITEMS.map((i) => {
                const body = <><span className={`ci ${i.key}`}><Icon name={i.icon} size={i.key === 'whatsapp' || i.key === 'linkedin' ? 18 : 19} /></span>
                  <span><small>{i.label}</small><b>{i.value}</b></span></>
                return <li key={i.key}>{i.href
                  ? <a href={i.href} {...(i.ext ? { target: '_blank', rel: 'noreferrer' } : {})}>{body}</a>
                  : <div className="mk-contact-static">{body}</div>}</li>
              })}
            </ul>
          </div>
          <div className="mk-contact-map">
            <FooterMap />
            <a className="mk-link" href={`https://www.google.com/maps?q=${CONTACT.lat},${CONTACT.lng}`} target="_blank" rel="noreferrer">Get directions <Icon name="arrow" size={16} /></a>
          </div>
        </div>

        <div className="footer-bottom mk-foot-bottom">
          <small>© {year} NexOra. All rights reserved.</small>
          <nav className="mk-legal" aria-label="Legal"><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms of use</Link></nav>
          <button type="button" className="mk-totop" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Icon name="up" size={16} /> Back to top</button>
        </div>
      </div>
    </footer>
  )
}
