import { CORNERS, INDUSTRY_BY_ID, MOOD_BY_ID, SECTIONS } from './options'

// ---------- colour maths ----------
const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)))
export const toRgb = (hex) => { let h = String(hex).replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) || 0) }
export const toHex = (rgb) => '#' + rgb.map((c) => clamp(c).toString(16).padStart(2, '0')).join('')
export const mix = (a, b, t) => { const x = toRgb(a), y = toRgb(b); return toHex(x.map((c, i) => c + (y[i] - c) * t)) }
const lum = (hex) => { const [r, g, b] = toRgb(hex).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05) }

// Nudge the brand colour until it can be seen against the page background (dark mode lightens, light mode darkens).
function visible(primary, bg, dark) {
  let c = primary, n = 0
  while (contrast(c, bg) < 3 && n++ < 12) c = mix(c, dark ? '#ffffff' : '#000000', 0.12)
  return c
}

export function palette(a) {
  const dark = a.mode === 'dark'
  const background = dark ? mix('#0e1116', a.primary, 0.07) : mix('#ffffff', a.primary, 0.015)
  const surface = dark ? mix(background, '#ffffff', 0.06) : mix('#ffffff', a.primary, 0.05)
  const primary = visible(a.primary, background, dark)
  return {
    primary, background, surface,
    secondary: mix(primary, dark ? '#ffffff' : '#000000', 0.28),
    accent: mix(primary, dark ? '#ffffff' : '#000000', 0.5),
    text: dark ? '#f3f4f6' : '#111827',
    muted: dark ? '#9ca3af' : '#6b7280',
    border: dark ? mix(background, '#ffffff', 0.16) : '#e5e7eb',
    adjusted: primary.toLowerCase() !== a.primary.toLowerCase(),
  }
}

// ---------- answers -> description for the design server ----------
export const productSectionList = (a) => SECTIONS.filter((s) => s.product && a.sections[s.id])
export const problems = (a) => (productSectionList(a).length ? [] : ['Choose at least one product section.'])

export function describeDesign(a) {
  const p = palette(a), m = MOOD_BY_ID[a.mood] || MOOD_BY_ID['clean-light'], ind = INDUSTRY_BY_ID[a.industry] || INDUSTRY_BY_ID.general
  const c = CORNERS[a.corners] || CORNERS.soft, tf = (v) => (v ? 'true' : 'false')
  const secs = productSectionList(a).map((s) => s.key).join(', ')
  return [
    `Create a complete online store design for a ${ind.name} shop with a ${m.words} look and feel. Apply EXACTLY the settings listed below, keep every other option at its normal default, and do not add styling that is not listed.`,
    `THEME COLORS: primary_color ${p.primary}; secondary_color ${p.secondary}; accent_color ${p.accent}; background_color ${p.background}; surface_color ${p.surface}; text_color ${p.text}; muted_text_color ${p.muted}; border_color ${p.border}.`,
    `TYPOGRAPHY: font_family ${a.font}; heading_size ${m.heading.size}; heading_weight ${m.heading.weight}; body_size medium.`,
    `SHAPE: global_border_radius ${c.radius}; global_shadow ${a.shadow}; button shape ${c.shape}.`,
    `HEADER: layout ${a.headerLayout}; sticky ${tf(a.sticky)}; show_search ${tf(a.icons.search)}; show_wishlist ${tf(a.icons.wishlist)}; show_account ${tf(a.icons.account)}; show_cart ${tf(a.icons.cart)}.`,
    `HOME HERO: layout ${a.hero}; height ${a.heroHeight}; overlay ${tf(a.hero === 'image-background')}; overlay_opacity 0.45; text_alignment left.`,
    `CATEGORIES ROW: display_mode ${a.categoriesRow}.`,
    `PRODUCT CARDS: style ${a.cardStyle}; hover_effect ${a.hover}; show_rating ${tf(a.cardShow.rating)}; show_wishlist ${tf(a.cardShow.wishlist)}; show_add_to_cart ${tf(a.cardShow.addToCart)}; show_badge ${tf(a.cardShow.badge)}.`,
    `PRODUCT SECTIONS (in this order): ${secs}. Each uses display_mode ${a.display}; columns desktop ${a.columns}, tablet 3, mobile 2; autoplay ${tf(a.autoplay)}.`,
    `OTHER SECTIONS: promotional banner enabled ${tf(a.sections.banner)}; testimonials enabled ${tf(a.sections.testimonials)}; newsletter enabled ${tf(a.sections.newsletter)}.`,
    `Text and images are supplied by the shop owner later, so keep all placeholder wording generic.`,
  ].join('\n')
}
