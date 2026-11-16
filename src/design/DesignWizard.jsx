import { useEffect, useState } from 'react'
import MiniStore from './MiniStore'
import { palette, problems } from './build'
import {
  CARD_SHOW, CARD_STYLES, CATEGORY_ROWS, COLUMNS, CORNERS, DEFAULT_ANSWERS, DISPLAYS, FONT_CHOICES, HEADER_LAYOUTS, HERO_HEIGHTS,
  HERO_LAYOUTS, HOVERS, ICONS, INDUSTRIES, MOODS, SECTIONS, SHADOWS, SWATCHES, industryPatch, moodPatch,
} from './options'
import { FONTS } from '../theme/tokens'
import './design.css'

const STEPS = ['Your shop', 'Look & feel', 'Page layout', 'Products & sections', 'Review']

function Choice({ on, onClick, children, className = '' }) {
  return <button type="button" role="radio" aria-checked={on} className={`dw-choice ${on ? 'on' : ''} ${className}`} onClick={onClick}>{children}</button>
}
function Toggle({ on, onClick, children }) {
  return <button type="button" role="switch" aria-checked={on} className={`dw-toggle ${on ? 'on' : ''}`} onClick={onClick}><i />{children}</button>
}
const Group = ({ title, hint, children }) => <div className="dw-group"><h3>{title}</h3>{hint && <p>{hint}</p>}<div className="dw-opts">{children}</div></div>

export default function DesignWizard({ onClose, onCreate }) {
  const [a, setA] = useState(DEFAULT_ANSWERS)
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (patch) => setA((x) => ({ ...x, ...patch }))
  const flip = (group, key) => setA((x) => ({ ...x, [group]: { ...x[group], [key]: !x[group][key] } }))
  const pal = palette(a)
  const issues = problems(a)

  // load the fonts once so the font cards can show real samples
  useEffect(() => {
    if (document.getElementById('dw-fonts')) return
    const l = document.createElement('link'); l.id = 'dw-fonts'; l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?' + Object.values(FONTS).map(([f]) => `family=${f.replace(/ /g, '+')}:wght@400;700`).join('&') + '&display=swap'
    document.head.appendChild(l)
  }, [])

  async function create() {
    setBusy(true); setError('')
    try { await onCreate(a) } catch (e) { setError(e.message || 'Could not create the theme.') } finally { setBusy(false) }
  }

  return (
    <div className="dw-bg" onClick={() => !busy && onClose()}>
      <div className="dw" role="dialog" aria-modal="true" aria-label="Design your shop" onClick={(e) => e.stopPropagation()}>
        <header className="dw-top">
          <div><small>Step {step + 1} of {STEPS.length}</small><h2>{STEPS[step]}</h2></div>
          <button type="button" className="dw-x" onClick={onClose} disabled={busy}>Close</button>
        </header>
        <div className="dw-bar"><i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>

        <div className="dw-body">
          <div className="dw-form">
            {step === 0 && (
              <Group title="What do you sell?" hint="We start you with a layout that suits your shop. You can change everything on the next steps.">
                {INDUSTRIES.map((i) => (
                  <Choice key={i.id} className="big" on={a.industry === i.id} onClick={() => set(industryPatch(i.id))}><b>{i.label}</b><small>{i.hint}</small></Choice>
                ))}
              </Group>
            )}

            {step === 1 && (<>
              <Group title="What should your shop feel like?">
                {MOODS.map((m) => <Choice key={m.id} className="big" on={a.mood === m.id} onClick={() => set(moodPatch(m.id))}><b>{m.label}</b><small>{m.hint}</small></Choice>)}
              </Group>
              <Group title="Brand colour" hint={pal.adjusted ? 'We lightened or darkened your colour a little so it stays easy to see on this background.' : 'Pick the colour of your buttons and highlights.'}>
                {SWATCHES.map((c) => <button key={c} type="button" role="radio" aria-checked={a.primary === c} aria-label={c} className={`dw-sw ${a.primary === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ primary: c })} />)}
                <label className="dw-custom">Custom <input type="color" value={a.primary} onChange={(e) => set({ primary: e.target.value })} /></label>
              </Group>
              <Group title="Page background">
                <Choice on={a.mode === 'light'} onClick={() => set({ mode: 'light' })}>Light</Choice>
                <Choice on={a.mode === 'dark'} onClick={() => set({ mode: 'dark' })}>Dark</Choice>
              </Group>
              <Group title="Font">
                {FONT_CHOICES.map((f) => <Choice key={f.id} on={a.font === f.id} onClick={() => set({ font: f.id })}><span className="dw-font" style={{ fontFamily: `'${FONTS[f.id][0]}', ${FONTS[f.id][1]}` }}>Aa</span>{f.label}</Choice>)}
              </Group>
              <Group title="Corners">{Object.entries(CORNERS).map(([id, c]) => <Choice key={id} on={a.corners === id} onClick={() => set({ corners: id })}>{c.label}</Choice>)}</Group>
              <Group title="Shadows">{SHADOWS.map((s) => <Choice key={s.id} on={a.shadow === s.id} onClick={() => set({ shadow: s.id })}>{s.label}</Choice>)}</Group>
            </>)}

            {step === 2 && (<>
              <Group title="Header">
                {HEADER_LAYOUTS.map((h) => <Choice key={h.id} on={a.headerLayout === h.id} onClick={() => set({ headerLayout: h.id })}>{h.label}</Choice>)}
                <Toggle on={a.sticky} onClick={() => set({ sticky: !a.sticky })}>Stays at the top while scrolling</Toggle>
              </Group>
              <Group title="Header icons">{ICONS.map((i) => <Toggle key={i.id} on={a.icons[i.id]} onClick={() => flip('icons', i.id)}>{i.label}</Toggle>)}</Group>
              <Group title="Top of the page (hero)">{HERO_LAYOUTS.map((h) => <Choice key={h.id} on={a.hero === h.id} onClick={() => set({ hero: h.id })}>{h.label}</Choice>)}</Group>
              <Group title="Hero height">{HERO_HEIGHTS.map((h) => <Choice key={h.id} on={a.heroHeight === h.id} onClick={() => set({ heroHeight: h.id })}>{h.label}</Choice>)}</Group>
              <Group title="Categories row">{CATEGORY_ROWS.map((c) => <Choice key={c.id} on={a.categoriesRow === c.id} onClick={() => set({ categoriesRow: c.id })}>{c.label}</Choice>)}</Group>
            </>)}

            {step === 3 && (<>
              <Group title="Show products as">{DISPLAYS.map((d) => <Choice key={d.id} on={a.display === d.id} onClick={() => set({ display: d.id })}>{d.label}</Choice>)}
                {a.display === 'carousel' && <Toggle on={a.autoplay} onClick={() => set({ autoplay: !a.autoplay })}>Slide automatically</Toggle>}</Group>
              <Group title="Products per row (desktop)">{COLUMNS.map((c) => <Choice key={c} on={a.columns === c} onClick={() => set({ columns: c })}>{c}</Choice>)}</Group>
              <Group title="Product card style">{CARD_STYLES.map((c) => <Choice key={c.id} on={a.cardStyle === c.id} onClick={() => set({ cardStyle: c.id })}>{c.label}</Choice>)}</Group>
              <Group title="When a shopper points at a card">{HOVERS.map((h) => <Choice key={h.id} on={a.hover === h.id} onClick={() => set({ hover: h.id })}>{h.label}</Choice>)}</Group>
              <Group title="Show on each card">{CARD_SHOW.map((c) => <Toggle key={c.id} on={a.cardShow[c.id]} onClick={() => flip('cardShow', c.id)}>{c.label}</Toggle>)}</Group>
              <Group title="Sections on your home page" hint="Choose at least one product section.">{SECTIONS.map((s) => <Toggle key={s.id} on={a.sections[s.id]} onClick={() => flip('sections', s.id)}>{s.label}</Toggle>)}</Group>
            </>)}

            {step === 4 && (
              <div className="dw-review">
                <p>This is your theme. We will build it from these choices, and you can preview it on the theme page before you use it.</p>
                <ul>
                  <li><b>Shop</b>{INDUSTRIES.find((i) => i.id === a.industry)?.label}</li>
                  <li><b>Feel</b>{MOODS.find((m) => m.id === a.mood)?.label} · {a.mode} page</li>
                  <li><b>Colour</b><i className="dw-dot" style={{ background: pal.primary }} />{pal.primary}</li>
                  <li><b>Font</b>{FONT_CHOICES.find((f) => f.id === a.font)?.label} · {CORNERS[a.corners].label} corners</li>
                  <li><b>Header</b>{HEADER_LAYOUTS.find((h) => h.id === a.headerLayout)?.label}{a.sticky ? ', sticky' : ''}</li>
                  <li><b>Hero</b>{HERO_LAYOUTS.find((h) => h.id === a.hero)?.label}, {a.heroHeight}</li>
                  <li><b>Products</b>{a.display}, {a.columns} per row, {CARD_STYLES.find((c) => c.id === a.cardStyle)?.label.toLowerCase()}</li>
                  <li><b>Sections</b>{SECTIONS.filter((s) => a.sections[s.id]).map((s) => s.label).join(', ')}</li>
                </ul>
                {issues.map((m) => <p key={m} className="dw-err" role="alert">{m}</p>)}
                {error && <p className="dw-err" role="alert">{error}</p>}
                {busy && <p className="dw-busy" role="status">Building your theme. This can take a minute…</p>}
              </div>
            )}
          </div>

          <aside className="dw-side" aria-label="Live preview">
            <small>Live preview</small>
            <MiniStore a={a} />
          </aside>
        </div>

        <footer className="dw-foot">
          <button type="button" className="pbtn ghost" onClick={() => (step ? setStep(step - 1) : onClose())} disabled={busy}>{step ? 'Back' : 'Cancel'}</button>
          {step < STEPS.length - 1
            ? <button type="button" className="pbtn" onClick={() => setStep(step + 1)}>Next</button>
            : <button type="button" className="pbtn" onClick={create} disabled={busy || issues.length > 0}>{busy ? 'Creating…' : 'Create my theme'}</button>}
        </footer>
      </div>
    </div>
  )
}
