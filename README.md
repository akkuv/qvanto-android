# Qvanto Customer Android App

Premium multi-vendor marketplace customer app built with **Expo SDK 51 + React Native + TypeScript**, designed with a warm editorial "Figma-style" design system (obsidian, cream, sand and champagne-gold accents).

## Screens included
- **Home** — Amazon/Flipkart-style **fixed top search header** with real search input, location row, quick access tiles, editorial hero with Discover CTA, shop-by-category rail, expandable deals rail, curated grid, promo banner, trending grid, editorial collections, verified vendor rail, trust strip and rewards banner
- **Explore / Search** — live search, category chips, deals filter, sort modes, product grid
- **Category** — collection banner + filtered products
- **Product detail** — image pager, pricing/discount, quantity selector, highlights, delivery card, verified reviews + write-review form, product Q&A + ask-question form, share sheet, add-to-compare, sticky Add to bag / Buy now bar
- **Bag (Cart)** — quantity steppers, remove, free-delivery hint, order summary
- **Checkout** — validated delivery address, Razorpay Checkout (test mode: UPI, Cards, NetBanking, Wallets) or Cash on Delivery, order summary, sticky place-order bar
- **Order confirmation / Order details** — success banner, status timeline, items, address, totals, seller fulfilment sub-orders, shipment tracking events, pending-payment **Pay now**, return/refund shortcut, support shortcut and cancel-order action
- **My Orders** — order history with status/payment badges
- **Wishlist** — saved products grid
- **Account** — member card, stats, reward/notification badges, quick access to Discover/Collections/Rewards/Compare, full shopping, services and settings menu, sign out
- **Separate auth screens** — dedicated **Login** screen (email + password), dedicated **Register** screen (name, email, mobile, password), dedicated **OTP Login** screen and **Forgot Password** reset flow — login and registration are no longer combined on one screen
- **Discover** — editorial stories with next/prev controls, shop-the-edit category chips, curated sections, verified vendor rail and trending products
- **Collections** — category collections + curated merchandising sections from the live catalog
- **Vendors / Vendor store** — searchable verified vendor list and full vendor storefront with product grid
- **Compare products** — compare up to 4 products side-by-side (price, rating, category, brand, seller, stock, highlights)
- **Profile & security** — edit name/mobile, verified mobile OTP flow, email change with verification code, change password, active sessions list with revoke/sign-out-others, account data export, delete account
- **Addresses** — full address book: add, edit, delete and set default delivery address
- **Notifications** — notification inbox with unread badge, mark read / mark all read, plus transactional and recovery/offers channel preferences (in-app, email, SMS, WhatsApp, push)
- **Rewards & Wallet** — loyalty points, tier, points history, reward redemption, gift-card balance checker, coupon validator, membership plans/billing and referral/reseller program with shareable referral link
- **Returns & refunds** — return policy, request a return from eligible orders and track status/QC/disposition/refund timeline
- **Settings** — account, discover, help/policies, legal pages (Privacy, Terms, Shipping, Returns), app info and sign out
- **Legal pages** — in-app Privacy Policy, Terms of Service, Shipping Policy and Returns & Refund Policy loaded from CMS
- **Support** — Qvanto Care help centre: create tickets, view conversation threads, send replies and track status/SLA
- **Offers** — member offers screen

## Download APK

**v1.0.3 (latest):** https://github.com/akkuv/qvanto-android/releases/download/v1.0.3/Qvanto-Customer-v1.0.3.apk

- Package: `com.qvanto.app` · Version 1.0.3 (versionCode 4)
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
- `android-home-search.png`

## Deep links
Existing deep links remain supported: `qvanto://product/:id`, `qvanto://order/:id`, `qvanto://category/:slug`, `qvanto://cart`, `qvanto://offers` and `https://qvanto.app/...`.

## Notes
- Razorpay is in backend **test mode**; Cash on Delivery is fully live.
- Razorpay Checkout runs inside an embedded WebView using Razorpay Checkout.js, with server-side HMAC-SHA256 signature verification. A native Razorpay Android SDK build is a future enhancement.
- Access tokens expire after 15 minutes; the app automatically refreshes them using a 30-day rotating refresh token stored in SecureStore, so long sessions keep working.
- Mobile OTP runs through the backend SMS integration. Until MSG91 credentials are configured, OTP is delivered by the backend's DEMO adapter and the code is auto-filled in the app.
- Reviews require a completed purchase (verified-purchase gate enforced by the backend). New product questions enter moderation before appearing publicly.
- Customer app covers browse/search → Discover/Collections/Vendors → wishlist → bag → Razorpay/COD checkout → order tracking/cancellation → returns/refunds → rewards/membership/referrals → notifications, profile/security, addresses, support and settings.
