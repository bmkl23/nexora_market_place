// Pictures for the home page. All are hot-linked (Unsplash); if one fails the themed artwork shows instead.
// To use your own pictures, replace the URLs here or point them at files in /public.
const u = (id, w = 600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`

export const SHOWCASE = [
  { title: 'Tech worth talking about', category: 'Electronics', more: 'Shop electronics', tiles: [
    { label: 'Headphones', img: u('1505740420928-5e560c06d30e') }, { label: 'Laptops', img: u('1496181133206-80ce9b88a853') },
    { label: 'Watches', img: u('1523275335684-37898b6baf30') }, { label: 'Cameras', img: u('1516035069371-29a1b244cc32') }] },
  { title: 'Fresh in fashion', category: 'Fashion', more: 'Shop fashion', tiles: [
    { label: 'Dresses', img: u('1515886657613-9f3515b0c78f') }, { label: 'Sneakers', img: u('1542291026-7eec264c27ff') },
    { label: 'Bags', img: u('1584917865442-de89df76afd3') }, { label: 'Sunglasses', img: u('1572635196237-14b3f281503f') }] },
  { title: 'Refresh your space', category: 'Home', more: 'Shop home', tiles: [
    { label: 'Living', img: u('1555041469-a586c61ea9bc') }, { label: 'Kitchen', img: u('1556909114-f6e7ad7d3136') },
    { label: 'Decor', img: u('1513694203232-719a280e022f') }, { label: 'Plants', img: u('1485955900006-10f4d324d411') }] },
  { title: 'Beauty & self-care', category: 'Beauty', more: 'Shop beauty', tiles: [
    { label: 'Makeup', img: u('1596462502278-27bfdc403348') }, { label: 'Skincare', img: u('1556228720-195a672e8a03') },
    { label: 'Fragrance', img: u('1541643600914-78b084683601') }, { label: 'Cosmetics', img: u('1522335789203-aabd1fc54bc9') }] },
]

// Round pictures for "Shop by category" (matched by category name, case-insensitive).
export const CATEGORY_IMG = {
  electronics: u('1498049794561-7780e7231661', 300), fashion: u('1441984904996-e0b6ba687e04', 300),
  home: u('1555041469-a586c61ea9bc', 300), beauty: u('1522335789203-aabd1fc54bc9', 300),
  sports: u('1517836357463-d25dfeac3438', 300),
}

export const BANNERS = {
  sell: u('1556740738-b6a63e27c4df', 1000),
  play: u('1511512578047-dfb367046420', 1000),
  slide3: u('1441986300917-64674bd600d8', 1000),
}

// Photos for shop cards. A shop's own picture (if the API sends one) wins; otherwise a stock photo
// for its category is picked by the shop id, so different shops in a category look different.
// If a link fails, the themed artwork shows instead.
const SHOP_PHOTOS = {
  electronics: ['1498049794561-7780e7231661', '1505740420928-5e560c06d30e', '1496181133206-80ce9b88a853', '1523275335684-37898b6baf30', '1516035069371-29a1b244cc32'],
  fashion: ['1441984904996-e0b6ba687e04', '1515886657613-9f3515b0c78f', '1542291026-7eec264c27ff', '1584917865442-de89df76afd3', '1572635196237-14b3f281503f'],
  home: ['1555041469-a586c61ea9bc', '1556909114-f6e7ad7d3136', '1513694203232-719a280e022f', '1485955900006-10f4d324d411'],
  beauty: ['1596462502278-27bfdc403348', '1556228720-195a672e8a03', '1541643600914-78b084683601', '1522335789203-aabd1fc54bc9'],
  sports: ['1517836357463-d25dfeac3438', '1461896836934-ffe607ba8211', '1571019613454-1cb2f99b2d8b'],
}
const GENERAL_PHOTOS = ['1441986300917-64674bd600d8', '1556740738-b6a63e27c4df', '1483985988355-763728e1935b']
const OWN_IMAGE_FIELDS = ['image', 'image_url', 'imageUrl', 'banner', 'banner_url', 'cover', 'cover_image', 'thumbnail', 'logo_url', 'logo']

export function shopImage(shop = {}, seed = 0) {
  for (const f of OWN_IMAGE_FIELDS) if (typeof shop[f] === 'string' && shop[f]) return shop[f]
  const pool = SHOP_PHOTOS[String(shop.category || '').toLowerCase()] || GENERAL_PHOTOS
  return u(pool[Math.abs(seed) % pool.length], 800)
}
