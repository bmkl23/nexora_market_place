import { Link, useLocation } from 'react-router-dom'
import { t, Ico, PHOTOS } from './techUi'
import './tm-landing.css'

// Free-to-use IT / software photos (Unsplash). If one cannot load, the local photo is shown instead.
const IMG = (id, w = 1100) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`
const P = {
  hero: 'photo-1551288049-bebda4e38f71',     // analytics dashboard on a laptop
  code: 'photo-1498050108023-c5249f4df085',  // code on a laptop
  team: 'photo-1522071820081-009f0129c71c',  // team working together
  server: 'photo-1558494949-ef010cbdcc31',   // data centre
  security: 'photo-1550751827-4bd374c3f58b', // cyber security
  circuit: 'photo-1518770660439-4636190af475', // hardware
  office: 'photo-1531297484001-80022131f5a1', // laptop workspace
  desk: 'photo-1460925895917-afdab827c52f',  // desk with analytics
}
function Pic({ id, w, alt = '', fallback = PHOTOS.desk, className }) {
  return (
    <img className={className} src={IMG(id, w)} alt={alt} loading="lazy"
      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallback }} />
  )
}

const CATS = [
  { icon: 'code', tone: 'blue', title: 'Software & tools', text: 'Little tools. Bigger possibilities.', img: P.code },
  { icon: 'net', tone: 'rose', title: 'Business solutions', text: 'Make your next move a good one.', img: P.team },
  { icon: 'box', tone: 'green', title: 'Creative & digital', text: "Bring what's in your head to life.", img: P.desk },
]
const AREAS = [['soft', 'Software'], ['shield', 'Cyber security'], ['net', 'Networks'], ['code', 'Web & mobile'], ['wrench', 'IT support'], ['chat', 'Consulting']]
const FEATURES = [
  ['eye', 'Try it before you bid', "Open live demos with the owner's own test login."],
  ['shield', 'Reviewed members only', 'Every owner and buyer is approved by a NexOra admin.'],
  ['gavel', 'Place a bid, follow it', 'Send your bid and watch its progress under My bids.'],
  ['chat', 'Talk to the makers', 'Ask the people behind the software directly.'],
]
const STEPS = [
  ['01', 'Join', 'Create a member account. An admin reviews it.'],
  ['02', 'Explore', 'Browse software and IT solutions, then open the demos.'],
  ['03', 'Bid', 'Place your bid and make your next move.'],
]

// What a visitor who is not logged in sees at /tech.
export default function TechWelcome() {
  const loc = useLocation()
  return (
    <div className="tm-lp">
      {/* hero */}
      <section className={t('welcome')}>
        <div className={t('wrap')}>
          <p className={t('crumbs')}>NexOra <span>/</span> Tech Marketplace</p>
          <div className={t('wgrid')}>
            <div className={t('wleft')}>
              <span className={t('kicker')}>A space for what's next</span>
              <h1>Good ideas.<br />Great <em>connections.<svg viewBox="0 0 340 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9 C70 2 140 12 214 6 S300 4 338 7" fill="none" stroke="#f08a3c" strokeWidth="3" strokeLinecap="round" /></svg></em></h1>
              <p className={t('wlead')}>Discover software that moves you forward.<br />Meet the people who make it possible.</p>
              <div className={t('lockbox')}>
                <span className={t('lb-ic')}><Ico name="lock" size={20} /></span>
                <div><b>Your next opportunity is on the inside.</b><p>A thoughtfully curated marketplace for approved members. Explore solutions, try demos, and make your next move.</p></div>
              </div>
              <div className={t('wctas')}>
                <Link className={t('btn accent lg')} to="/tech/register">Join the Tech Marketplace <Ico name="arrow" size={18} /></Link>
                <Link className={t('tlink')} to="/tech/login" state={{ from: loc.pathname }}>Already a member? Log in <Ico name="arrowup" size={14} /></Link>
              </div>
              <Link className={t('tlink')} to="/register">Here to sell? Open a seller account <Ico name="arrowup" size={14} /></Link>
              <p className={t('trust')}><Ico name="shield" size={16} />Reviewed members. Meaningful connections.</p>
            </div>
            <div className={t('wright')}>
              <figure className="lp-hero">
                <div className="lp-hero-top"><span><Ico name="code" size={15} />The NexOra Tech Collection</span></div>
                <Pic id={P.hero} w={1200} alt="Software dashboard on a laptop" fallback={PHOTOS.plinth} className="lp-hero-img" />
                <div className="lp-hero-note"><span><Ico name="shield" size={20} /></span><div><small>A little more peace of mind</small><b>Good company. By design.</b></div></div>
                <div className="lp-hero-foot">Software. Solutions. Possibilities.</div>
                <div className="lp-inset"><Pic id={P.code} w={500} alt="" /></div>
                <div className="lp-chip"><Ico name="eye" size={16} />Live demos</div>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* areas strip */}
      <section className="lp-strip">
        <div className={t('wrap')}>
          <small>Everything IT, in one place</small>
          <ul>{AREAS.map(([i, n]) => <li key={n}><Ico name={i} size={20} />{n}</li>)}</ul>
        </div>
      </section>

      {/* categories */}
      <section className="lp-sec">
        <div className={t('wrap')}>
          <div className="lp-head"><div><span className={t('kicker')}>A world of possibilities</span><h2>Find your kind of next.</h2></div><p>Thoughtful solutions. Talented people. All in one good place.</p></div>
          <div className="lp-cards">
            {CATS.map((c) => (
              <article key={c.title} className={`lp-card ${c.tone}`}>
                <div className="lp-card-img"><Pic id={c.img} w={700} alt="" /></div>
                <div className="lp-card-body"><span className="lp-card-ic"><Ico name={c.icon} size={22} /></span><h3>{c.title}</h3><p>{c.text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* features */}
      <section className="lp-sec lp-feat">
        <div className={`${t('wrap')} lp-split`}>
          <div className="lp-split-img">
            <Pic id={P.office} w={1000} alt="Developer workspace" />
            <div className="lp-float"><Ico name="check" size={18} /><div><b>Verified owners</b><small>Reviewed before they sell</small></div></div>
          </div>
          <div>
            <span className={t('kicker')}>Why NexOra Tech</span>
            <h2>Buy and sell IT solutions with confidence.</h2>
            <p className="lp-lead">From small tools to full business systems, everything is listed by approved owners and ready to try.</p>
            <ul className="lp-list">
              {FEATURES.map(([i, h, d]) => <li key={h}><span><Ico name={i} size={20} /></span><div><b>{h}</b><p>{d}</p></div></li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* gallery */}
      <section className="lp-sec">
        <div className={t('wrap')}>
          <div className="lp-head"><div><span className={t('kicker')}>Built for real work</span><h2>Systems that keep businesses running.</h2></div></div>
          <div className="lp-gallery">
            {[[P.server, 'Hosting and infrastructure', 'tall'], [P.security, 'Security and protection', ''], [P.team, 'Teams and consulting', ''], [P.circuit, 'Hardware and networks', 'wide']].map(([id, label, cls]) => (
              <figure key={label} className={cls}><Pic id={id} w={800} alt={label} /><figcaption>{label}</figcaption></figure>
            ))}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="lp-sec">
        <div className={t('wrap')}>
          <div className="lp-head"><div><span className={t('kicker')}>How it works</span><h2>Three steps to your next solution.</h2></div></div>
          <ol className="lp-steps">{STEPS.map(([n, h, d]) => <li key={n}><b>{n}</b><h3>{h}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>

      {/* final call */}
      <section className="lp-cta">
        <div className={t('wrap')}>
          <h2>Ready for your next move?</h2>
          <p>Join as a member to explore solutions, try demos and place bids.</p>
          <div>
            <Link className={t('btn accent lg')} to="/tech/register">Join the Tech Marketplace <Ico name="arrow" size={18} /></Link>
            <Link className="lp-ghost" to="/tech/login" state={{ from: loc.pathname }}>Log in</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
