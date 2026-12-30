# Qvanto Customer Android App

Premium multi-vendor marketplace customer app built with **Expo SDK 51 + React Native + TypeScript**, designed with a warm editorial "Figma-style" design system (obsidian, cream, sand and champagne-gold accents).

## Screens included
- **Home** — editorial hero, search pill, shop-by-category, curated grid, deals rail, promo banner, trending grid, editorial collections
- **Explore / Search** — live search, category chips, deals filter, sort modes, product grid
- **Category** — collection banner + filtered products
- **Product detail** — image pager, pricing/discount, quantity selector, highlights, delivery card, reviews, sticky Add to bag / Buy now bar
- **Bag (Cart)** — quantity steppers, remove, free-delivery hint, order summary
- **Checkout** — validated delivery address, Razorpay Checkout (test mode: UPI, Cards, NetBanking, Wallets) or Cash on Delivery, order summary, sticky place-order bar
- **Order confirmation / Order details** — success banner, status timeline, items, address, totals, pending-payment **Pay now** action that reopens Razorpay
- **My Orders** — order history with status/payment badges
- **Wishlist** — saved products grid
- **Account** — member card, stats, orders/wishlist/address/offers/support menu, sign out
- **Auth** — polished dark obsidian sign-in / register plus **mobile OTP login** (demo OTP auto-filled when SMS is in demo mode), with guest browsing
- **Support** — Qvanto Care help centre: create tickets, view conversation threads, send replies and track status/SLA
- **Offers** — member offers screen

## Download APK

**v1.0.1 (latest):** https://github.com/akkuv/qvanto-android/releases/download/v1.0.1/Qvanto-Customer-v1.0.1.apk

- Package: `com.qvanto.app` · Version 1.0.1 (versionCode 2)
- API: live Oracle backend `https://132.226.187.171.sslip.io`
- Signed with the Android debug keystore (installable for testing; Play Store release needs a release keystore + AAB)

### Razorpay test payment
At checkout choose **Razorpay** → **More Options** → **Cards** → use test card `4100 2800 0000 1007`, any future expiry, any CVV → on the Razorpay demo bank page choose **Success**. The app verifies the payment signature on the server and updates the order to CAPTURED. Razorpay is in **test mode**; no real money moves.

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
- `android-support.png`
- `android-razorpay-checkout.png`

## Deep links
Existing deep links remain supported: `qvanto://product/:id`, `qvanto://order/:id`, `qvanto://category/:slug`, `qvanto://cart`, `qvanto://offers` and `https://qvanto.app/...`.

## Notes
- Razorpay is in backend **test mode**; Cash on Delivery is fully live.
- Razorpay Checkout runs inside an embedded WebView using Razorpay Checkout.js, with server-side HMAC-SHA256 signature verification. A native Razorpay Android SDK build is a future enhancement.
- Access tokens expire after 15 minutes; the app automatically refreshes them using a 30-day rotating refresh token stored in SecureStore, so long sessions keep working.
- Mobile OTP runs through the backend SMS integration. Until MSG91 credentials are configured, OTP is delivered by the backend's DEMO adapter and the code is auto-filled in the app.
- Uploads/reviews/returns remain available on web; customer app currently covers browse → wishlist → bag → checkout → order tracking + support tickets.
