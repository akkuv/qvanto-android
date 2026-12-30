# Qvanto Customer Android App

Premium multi-vendor marketplace customer app built with **Expo SDK 51 + React Native + TypeScript**, designed with a warm editorial "Figma-style" design system (obsidian, cream, sand and champagne-gold accents).

## Screens included
- **Home** — editorial hero, search pill, shop-by-category, curated grid, deals rail, promo banner, trending grid, editorial collections
- **Explore / Search** — live search, category chips, deals filter, sort modes, product grid
- **Category** — collection banner + filtered products
- **Product detail** — image pager, pricing/discount, quantity selector, highlights, delivery card, reviews, sticky Add to bag / Buy now bar
- **Bag (Cart)** — quantity steppers, remove, free-delivery hint, order summary
- **Checkout** — validated delivery address, payment method (COD + test UPI/Card), order summary, sticky Place order bar
- **Order confirmation / Order details** — success banner, status timeline, items, address, totals
- **My Orders** — order history with status/payment badges
- **Wishlist** — saved products grid
- **Account** — member card, stats, orders/wishlist/address/offers/support menu, sign out
- **Auth** — polished dark obsidian sign-in / create-account flow with guest browsing
- **Offers** — member offers screen

## Live backend
The app is wired to the live Qvanto full-stack API:

`EXPO_PUBLIC_API_BASE_URL=https://132.226.187.171.sslip.io`

## Run locally
```bash
cd mobile
npm install
npx expo start
```
Then press `a` for Android emulator / scan the QR with Expo Go.

## Verify
```bash
npm run typecheck
npm test
npx expo export --platform android --output-dir /tmp/qvanto-android-export
```

## Design preview screenshots
See `docs/screenshots/`:
- `mobile-home.png`
- `mobile-explore.png`
- `mobile-product.png`
- `mobile-cart.png`
- `mobile-checkout.png`
- `mobile-order.png`
- `mobile-account.png`
- `mobile-auth.png`
- `mobile-register.png`

## Deep links
Existing deep links remain supported: `qvanto://product/:id`, `qvanto://order/:id`, `qvanto://category/:slug`, `qvanto://cart`, `qvanto://offers` and `https://qvanto.app/...`.

## Notes
- Payment methods UPI/Card are backend **test mode**; Cash on Delivery is fully live.
- Native Razorpay Android SDK checkout can be added with an Expo dev build next.
- Uploads/reviews/returns remain available on web; customer app currently covers browse → wishlist → bag → checkout → order tracking flow.
