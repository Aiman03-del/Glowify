# Glowify

A skincare storefront built with Next.js, React and Tailwind CSS. Customers can
browse a 6-product catalog, filter by category, skin type and concern, compare
products, take a skin quiz, save favorites, and check out as a guest with Cash
on Delivery, bKash, Nagad, or card payment in Stripe test mode.

Live site: https://glowify-phi.vercel.app

## Features

- Product catalog with search, filters, sorting, sale pricing and stock status
- Product pages with variant pricing, gallery, reviews and related products
- Cart drawer with quantity controls, promo codes (`GLOW10`, `WELCOME15`) and a
  free-shipping progress bar (free over $50)
- Guest checkout with delivery options and order confirmation with order number
- Order tracking, wishlist, compare (up to 4 products) and recently viewed
- Skin quiz with a recommended routine
- Google sign-in (Firebase Auth), account page with orders and saved addresses
- Admin dashboard for orders, stock, prices and coupons
- Blog, ingredient glossary, FAQ and policy pages
- SEO metadata, Open Graph cards, product structured data, sitemap and robots

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

Copy these into `.env.local` (and into Vercel project settings for production):

```bash
# Firebase (Google sign-in) — from Firebase console > Project settings > Your apps
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Stripe — card payments currently run in an in-app test-mode demo.
# To accept real payments, create a Stripe account, then set:
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=

# Optional analytics
NEXT_PUBLIC_GA_ID=
```

For Google sign-in to work, enable the Google provider in
Firebase console > Authentication > Sign-in method, and add your domain under
Authentication > Settings > Authorized domains.

### Database (Cloud Firestore)

Orders, reviews, contact messages, newsletter signups and shop settings
(announcement, coupons, price/stock overrides) are stored in Cloud Firestore,
so they work across devices. The six-product catalogue is seeded from the
admin dashboard with the "Sync catalogue to database" button.

One-time setup in the Firebase console:

1. Build > Firestore Database > Create database (production mode).
2. Firestore Database > Rules — paste the contents of `firestore.rules`
   from this repo and publish.
3. Sign in to `/admin` with Google and click "Sync catalogue to database".

If Firestore is unreachable the storefront falls back to its bundled
catalogue and on-device storage, so the shop never breaks.

### Stripe test mode

Checkout includes a card option that runs in test mode — no real charge is made.
Use test card `4242 4242 4242 4242` with any future expiry and any CVC to see a
successful payment, or `4000 0000 0000 0002` to see a declined card. The demo
flow lives in `lib/stripeDemo.ts` and is shaped like Stripe PaymentIntents, so
real keys can be wired in later without changing the checkout UI.

## Store settings

Shop details that an owner would change — WhatsApp number, bKash/Nagad merchant
numbers, delivery charges, promo codes and social links — live in one file:
`lib/site.ts`.

## Tech

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, Framer Motion, Lucide icons, Sonner toasts
- Firebase Authentication (Google sign-in) and Cloud Firestore
- Deployed on Vercel from GitHub

## Scripts

```bash
npm run dev     # local development
npm run build   # production build
npm run start   # run the production build
npm run lint    # ESLint
```

Firebase project: `glowify-1e00b` (Firestore + Google sign-in). Web config is supplied through the `NEXT_PUBLIC_FIREBASE_*` environment variables.

## Production deployment

Production deploys automatically from the `main` branch on Vercel. After
changing any `NEXT_PUBLIC_FIREBASE_*` environment variable in Vercel, push a
new commit (or redeploy) so the new values are baked into the client bundle —
existing deployments keep serving the old config.
