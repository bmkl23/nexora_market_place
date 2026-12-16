# Find the Treasure -> Nexora game hub

1. Install (once):
   npm i three@0.160.0 @react-three/fiber@8 @react-three/drei@9
   (the Mighty Ring keeps using its own `three128` alias, so nothing clashes)

2. Copy this zip over the project root (it adds/replaces):
   api/game.js, api/image.js           -> Vercel functions (replace the Next.js /api routes)
   treasureDevApi.js                   -> makes /api/* work in `npm run dev`
   public/treasure/*, public/games/treasure-*.jpg
   src/games/treasure/*                -> the game
   src/pages/FullGame.jsx, src/pages/Play.jsx, src/offers/normalize.js, src/market/config.js  (small edits, see below)

3. vite.config.js is included in this zip (already has treasureApi() added; your proxy is kept). Skip this step if you replace it.

4. Your ORIGINAL home picture: copy `public/home-bg.jpg` from the Next.js project to `public/treasure/home-bg.jpg`
   (a plain beach is included as a fallback).

If you changed those 4 existing files since 9 Dec, make just these edits instead of replacing them:
 - market/config.js  : add the `treasure` entry to GAMES (id 'treasure')
 - pages/Play.jsx    : FULL = {..., treasure: '/play/treasure/full'}
 - offers/normalize.js: detectGame -> 'treasure'; GAME_NAMES/FULL_PATH get `treasure`
 - pages/FullGame.jsx: lazy TreasureGame in COMPONENTS; back link -> `/play/${id}`
Env (optional): GAME_API_URL, IMAGE_HOSTS (Vercel env vars), VITE_GRID_ROWS / VITE_GRID_COLS.
