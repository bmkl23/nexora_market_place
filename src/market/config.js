// Fixed white NexOra look for the marketplace shell. Only /shop/* pages use the per-shop LLM theme.
export const MARKET_CONFIG = {
  theme: {
    primary_color: '#111827', secondary_color: '#374151', accent_color: '#4F46E5',
    background_color: '#FFFFFF', surface_color: '#F7F8FA', text_color: '#111827',
    muted_text_color: '#6B7280', border_color: '#E5E7EB',
    typography: { font_family: 'inter', heading_weight: 'bold', body_size: 'medium', heading_color: '#0B1220', body_color: '#4B5563' },
    global_border_radius: 'medium', global_shadow: 'subtle',
  },
  layout: { max_width: 'large', section_gap: 'medium',
    page_padding: { mobile: 'small', tablet: 'medium', desktop: 'large', large_desktop: 'large' } },
  behaviour: { enable_animations: true, enable_hover_effects: true, enable_smooth_scroll: true },
}

// Used until the API exposes categories to logged-out visitors (shop/get/categories needs a token).
export const FALLBACK_CATEGORIES = (import.meta.env.VITE_CATEGORIES || 'Electronics,Fashion,Home,Beauty,Sports')
  .split(',').map((s) => s.trim()).filter(Boolean)

// Background photo for the marketplace. Override with VITE_BG_IMAGE (any https image URL or /public path).
export const BG_IMAGE = import.meta.env.VITE_BG_IMAGE
  || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=70'

// Hero pictures (the two squares on the home page). Override with VITE_HERO_IMG_1 / VITE_HERO_IMG_2,
// or drop files in /public and use paths like /hero1.jpg. If a link fails the artwork stays.
export const HERO_IMAGES = [
  import.meta.env.VITE_HERO_IMG_1 || 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=75',
  import.meta.env.VITE_HERO_IMG_2 || 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=75',
]

export const GAMES = [
  { id: 'mighty-ring', name: 'Mighty Ring', tag: 'Strategy', genre: 'Strategy & board', tint: '#ecd2a4',
    blurb: 'Lead the Fellowship against the Shadow Army on a six by six board. Win to unlock a discount.',
    about: 'Command the Fellowship on a six by six board and capture the Shadow King before the Shadow Army captures yours. Win and a 15% coupon lands in your wallet.',
    reward: '15% off', icon: '/games/ring-icon.jpg', hero: '/games/ring-4.jpg', thumb: '/games/ring-4.jpg',
    shots: ['/games/ring-4.jpg', '/games/ring-2.jpg', '/games/ring-3.jpg', '/games/ring-1.jpg'] },
  { id: 'wheel', name: 'Wheel Picker', tag: 'Luck', genre: 'Luck & prizes', tint: '#d7cff3',
    blurb: 'Spin the wheel and land a coupon. One spin, no skill needed.',
    about: 'Give the wheel a spin and see where the pointer lands. Prizes range from 5% to 20% off, and every win is saved to your coupon wallet.',
    reward: '5-20% off', icon: '/games/wheel-icon.jpg', hero: '/games/wheel-1.jpg', thumb: '/games/wheel-1.jpg', heroFit: 'contain', heroBg: '#161229',
    shots: ['/games/wheel-1.jpg'] },
  { id: 'runner', name: 'Forest Run', tag: 'Arcade', genre: 'Arcade & running', tint: '#c9e3f2',
    blurb: 'Jump the rocks and logs. Reach a score of 500 to unlock a discount.',
    about: 'Run through forests, hills and snowy peaks. Jump over rocks and logs, and reach a score of 500 to win a 10% coupon. Press Space or tap to jump.',
    reward: '10% off', icon: '/games/runner-icon.jpg', hero: '/games/runner-2.jpg', thumb: '/games/runner-2.jpg',
    shots: ['/games/runner-1.jpg', '/games/runner-2.jpg'] },
  { id: 'treasure', name: 'Find the Treasure', tag: 'Puzzle', genre: 'Puzzle & hunt', tint: '#cfe8c4',
    blurb: 'Follow the clues across a hidden picture and dig up the treasure before your moves run out.',
    about: 'Dig the glowing square to get a clue, then follow each clue to the next square. Hot, warm and cold hints guide you. Find the treasure chest before you run out of moves to win a 10% coupon.',
    reward: '10% off', icon: '/games/treasure-icon.jpg', hero: '/games/treasure-1.jpg', thumb: '/games/treasure-1.jpg',
    shots: ['/games/treasure-1.jpg', '/games/treasure-2.jpg'] },
  { id: 'underwater', name: 'Underwater Battle', tag: 'Arcade', genre: 'Arcade & shooter', tint: '#bfe3f5',
    blurb: 'Pilot a submarine, sink the fish and beat the Octopus Boss. Fire a mortar with a hand gesture.',
    about: 'Move your submarine with the arrow keys (or on-screen buttons). Torpedoes fire automatically; press Space or use a hand gesture on your webcam to launch the mortar. Destroy 5 fish and the Octopus Boss to win a 15% coupon.',
    reward: '15% off', icon: '/games/underwater-icon.jpg', hero: '/games/underwater-1.jpg', thumb: '/games/underwater-1.jpg',
    shots: ['/games/underwater-1.jpg', '/games/underwater-2.jpg'] },
]

// Contact details shown in the footer. The values below are PLACEHOLDERS: set the VITE_CONTACT_* / VITE_MAP_* vars
// in .env (see .env.example) or edit them here.
const env = import.meta.env
const phone = env.VITE_CONTACT_PHONE || '+94 77 123 4567'
export const CONTACT = {
  phone,
  whatsapp: String(env.VITE_CONTACT_WHATSAPP || phone).replace(/\D/g, ''), // digits only, with country code
  email: env.VITE_CONTACT_EMAIL || 'hello@nexora.example',
  linkedin: env.VITE_CONTACT_LINKEDIN || 'https://www.linkedin.com/company/nexora',
  address: env.VITE_CONTACT_ADDRESS || 'NexOra Marketplace, Negombo, Sri Lanka',
  hours: env.VITE_CONTACT_HOURS || 'Mon–Fri, 9:00 AM – 6:00 PM',
  lat: Number(env.VITE_MAP_LAT) || 7.2083,
  lng: Number(env.VITE_MAP_LNG) || 79.8358,
  zoom: Number(env.VITE_MAP_ZOOM) || 14,
}
