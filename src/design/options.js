// Everything an owner can choose in the design wizard. Each value is one the storefront renderer understands
// (see src/theme/tokens.js and src/config/defaults.js), so no answer can produce a theme the shop cannot draw.

export const MOODS = [
  { id: 'clean-light', label: 'Clean & minimal', hint: 'White space, calm and simple', words: 'clean, minimal and calm', mode: 'light', primary: '#111827', font: 'inter', corners: 'soft', shadow: 'subtle', heading: { size: 'large', weight: 'semibold' } },
  { id: 'bold-dark', label: 'Bold & dark', hint: 'Dark pages, strong contrast', words: 'bold, dark, energetic and editorial', mode: 'dark', primary: '#2563eb', font: 'montserrat', corners: 'soft', shadow: 'medium', heading: { size: 'xl', weight: 'extrabold' } },
  { id: 'warm', label: 'Warm & friendly', hint: 'Soft colours, welcoming', words: 'warm, friendly and welcoming', mode: 'light', primary: '#c2410c', font: 'lora', corners: 'round', shadow: 'subtle', heading: { size: 'large', weight: 'bold' } },
  { id: 'luxury', label: 'Luxury', hint: 'Elegant, premium and refined', words: 'elegant, premium and refined', mode: 'dark', primary: '#b8860b', font: 'playfair', corners: 'sharp', shadow: 'small', heading: { size: 'large', weight: 'medium' } },
  { id: 'fresh', label: 'Fresh & playful', hint: 'Bright, youthful and light', words: 'fresh, bright and playful', mode: 'light', primary: '#0d9488', font: 'poppins', corners: 'round', shadow: 'small', heading: { size: 'large', weight: 'bold' } },
]
export const MOOD_BY_ID = Object.fromEntries(MOODS.map((m) => [m.id, m]))

export const INDUSTRIES = [
  { id: 'fashion', label: 'Fashion & apparel', icon: '👕', name: 'fashion and clothing', preset: { mood: 'bold-dark', hero: 'image-background', display: 'carousel', columns: 4, cardStyle: 'rounded' } },
  { id: 'electronics', label: 'Electronics & gadgets', icon: '🎧', name: 'electronics and gadgets', preset: { mood: 'clean-light', hero: 'image-right', display: 'grid', columns: 4, cardStyle: 'bordered' } },
  { id: 'home', label: 'Home & living', icon: '🛋️', name: 'home and living', preset: { mood: 'warm', hero: 'image-left', display: 'grid', columns: 3, cardStyle: 'minimal' } },
  { id: 'beauty', label: 'Beauty & self-care', icon: '💄', name: 'beauty and self-care', preset: { mood: 'fresh', font: 'playfair', hero: 'image-right', display: 'carousel', columns: 4, cardStyle: 'rounded' } },
  { id: 'sports', label: 'Sports & outdoor', icon: '⚽', name: 'sports and outdoor', preset: { mood: 'bold-dark', font: 'oswald', corners: 'sharp', hero: 'image-background', display: 'grid', columns: 4, cardStyle: 'rounded' } },
  { id: 'general', label: 'Something else', icon: '🛍️', name: 'general retail', preset: {} },
]
export const INDUSTRY_BY_ID = Object.fromEntries(INDUSTRIES.map((i) => [i.id, i]))

export const SWATCHES = ['#111827', '#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0d9488', '#0891b2']

// Only fonts the renderer already knows (FONTS in theme/tokens.js).
export const FONT_CHOICES = [
  { id: 'inter', label: 'Inter' }, { id: 'montserrat', label: 'Montserrat' }, { id: 'poppins', label: 'Poppins' },
  { id: 'roboto', label: 'Roboto' }, { id: 'dm-sans', label: 'DM Sans' }, { id: 'raleway', label: 'Raleway' },
  { id: 'oswald', label: 'Oswald' }, { id: 'playfair', label: 'Playfair Display' }, { id: 'lora', label: 'Lora' },
]

export const CORNERS = {
  sharp: { label: 'Sharp', radius: 'small', shape: 'square' },
  soft: { label: 'Soft', radius: 'medium', shape: 'rounded' },
  round: { label: 'Round', radius: 'large', shape: 'rounded' },
}
export const SHADOWS = [{ id: 'none', label: 'None' }, { id: 'subtle', label: 'Subtle' }, { id: 'medium', label: 'Strong' }]

export const HEADER_LAYOUTS = [
  { id: 'logo-left-menu-center', label: 'Logo left, menu centre' },
  { id: 'logo-center', label: 'Logo centred' },
]
export const HERO_LAYOUTS = [
  { id: 'image-right', label: 'Text left, image right' },
  { id: 'image-left', label: 'Image left, text right' },
  { id: 'image-background', label: 'Full-width image' },
]
export const HERO_HEIGHTS = [{ id: 'medium', label: 'Medium' }, { id: 'large', label: 'Large' }, { id: 'xl', label: 'Extra large' }]
export const CATEGORY_ROWS = [{ id: 'horizontal_scroll', label: 'Scrolling row' }, { id: 'grid', label: 'Grid' }]
export const DISPLAYS = [{ id: 'carousel', label: 'Carousel' }, { id: 'grid', label: 'Grid' }]
export const COLUMNS = [3, 4, 5]
export const CARD_STYLES = [{ id: 'rounded', label: 'Rounded card' }, { id: 'bordered', label: 'Outlined' }, { id: 'minimal', label: 'Minimal' }]
export const HOVERS = [{ id: 'image_zoom', label: 'Zoom the photo' }, { id: 'none', label: 'No effect' }]

export const ICONS = [{ id: 'search', label: 'Search' }, { id: 'wishlist', label: 'Wishlist' }, { id: 'account', label: 'Account' }, { id: 'cart', label: 'Cart' }]
export const CARD_SHOW = [{ id: 'rating', label: 'Ratings' }, { id: 'wishlist', label: 'Wishlist heart' }, { id: 'addToCart', label: 'Add to cart' }, { id: 'badge', label: 'NEW / SALE badges' }]
export const SECTIONS = [
  { id: 'newArrivals', label: 'New arrivals', product: true, key: 'new_arrivals' },
  { id: 'featured', label: 'Featured products', product: true, key: 'featured' },
  { id: 'trending', label: 'Trending now', product: true, key: 'trending' },
  { id: 'recommended', label: 'Recommended for you', product: true, key: 'recommended' },
  { id: 'banner', label: 'Promotional banner', product: false },
  { id: 'testimonials', label: 'Customer reviews', product: false },
  { id: 'newsletter', label: 'Newsletter sign-up', product: false },
]

export const DEFAULT_ANSWERS = {
  industry: 'general', mood: 'clean-light', mode: 'light', primary: '#111827', font: 'inter', corners: 'soft', shadow: 'subtle',
  headerLayout: 'logo-left-menu-center', sticky: true, icons: { search: true, wishlist: true, account: true, cart: true },
  hero: 'image-right', heroHeight: 'large', categoriesRow: 'horizontal_scroll',
  display: 'carousel', columns: 4, autoplay: false, cardStyle: 'rounded', hover: 'image_zoom',
  cardShow: { rating: true, wishlist: true, addToCart: true, badge: true },
  sections: { newArrivals: true, featured: true, trending: false, recommended: true, banner: true, testimonials: false, newsletter: true },
}

// Picking a mood sets the look (colour, mode, font, corners, shadow). Picking an industry sets a sensible starting layout.
export const moodPatch = (id) => { const m = MOOD_BY_ID[id]; return { mood: id, mode: m.mode, primary: m.primary, font: m.font, corners: m.corners, shadow: m.shadow } }
export const industryPatch = (id) => { const p = INDUSTRY_BY_ID[id].preset; return { industry: id, ...moodPatch(p.mood || 'clean-light'), ...p } }
