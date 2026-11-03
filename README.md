# NexOra – integrated system (React + Vite)

One project containing the marketplace, shop storefronts, seller/admin portals and all three Play & Save games.

    npm install
    npm run dev        # dev server with API proxies
    npm run build      # production build (deploy to Vercel; vercel.json included)

## What was merged
| Source zip | Now lives at |
|---|---|
| nexora-storefront-updated | project base (marketplace, shops, auth, dashboards, themes, footer/map) |
| nexora-storefront (older) | superseded by the updated version |
| wheel-picker-app (Next.js) | `src/games/WheelPicker.tsx` – full wheel, confetti, sound; win saves a 5–20% coupon |
| Nexora--main (Next.js) | `src/games/forest/` – full Forest Run engine; score ≥ 500 saves a 10% coupon |
| realms-of-the-ring-updated (Next.js) | `src/games/RealmsBoard.jsx` + `src/games/realms/` – 3D battle board at `/play/mighty-ring/battle`; victory saves a 15% coupon |

## Routes
`/`, `/shops`, `/c/:category`, `/play`, `/play/mighty-ring` (choose Battle Board or Quick match), `/play/mighty-ring/battle`, `/play/wheel`, `/play/runner`, `/cart`, `/login`, `/register`, `/owner`, `/admin`, `/owner/themes`, `/shop/:category/:shopId`

## Backends
- `/api` -> API Gateway (auth, shops, products)
- `/design-api` -> http://3.110.222.67:8000 (design configs + Mighty Ring game API: `/mighty-ring/initial-state/{role}`, `/mighty-ring/play`)
Proxied by `vite.config.js` in dev and `vercel.json` in production (avoids https -> http mixed content).

## Notes
- The Realms board needs three r128, installed as the alias `three128`; the quick-match board uses three 0.160.
- All wins call `awardCoupon()` in `src/games/wallet.js` (browser storage).
