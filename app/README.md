# Diet Crate: React + Vite app

A 1:1 React port of the static site in the repo root. The original `index.html`, `admin.html`, `js/` and `css/` files are untouched; this app lives entirely in `app/`.

## Routes

| Route | Page |
|-------|------|
| `/` | Storefront (header, hero, crates, how it works, pricing, IT parks, sample menu, enquiry, about, CTA, footer, cart drawer) |
| `/book` | Booking: crates and quantity, name, IT park, plan, order summary, WhatsApp checkout, Razorpay Pay Now. Preselect a crate with `/book?crate=power` (or `slim`, `bulk`, `balance`) and a plan with `?plan=` |
| `/about` | About Us: kitchen story, photo gallery with lightbox, videos |
| `/admin` | Orders dashboard (password gate, stats, filters, Firestore orders table) |

## Run locally

```bash
cd app
npm install
cp .env.example .env.local   # optional, fill in your keys
npm run dev                  # http://localhost:5173
```

## Where to edit things

| What | File |
|------|------|
| Crates, prices, plans, sample menu, IT parks, site config | `src/data/catalog.js` |
| About page photos and videos | `src/data/gallery.js` (put files in `public/gallery/`) |
| WhatsApp number, phone, email, Firebase, Razorpay, admin password, GA4 | `.env.local` (see `.env.example`) |
| Global stylesheet (copy of `../css/style.css`) | `src/styles/style.css` |

`VITE_*` values are baked in at build time, so set them before running `npm run build`. Without them, the current site values are used (WhatsApp `917624807049`, etc.).

## Deploy to Firebase Hosting

`firebase.json` and `.firebaserc` are in the repo root. Hosting serves `app/dist`, rewrites every route to `index.html` (so `/book`, `/about` and `/admin` work on refresh), caches hashed files in `assets/` for a year and tells browsers to revalidate HTML on every visit.

One-time setup:

1. Create a project in the [Firebase console](https://console.firebase.google.com) (the same project as your Firestore `orders` collection works).
2. Replace `YOUR_FIREBASE_PROJECT_ID` in `.firebaserc` with your project ID.
3. Install the CLI and log in: `npm install -g firebase-tools` then `firebase login`.

Each deploy, from the repo root:

```bash
npm --prefix app ci
npm --prefix app run build          # writes app/dist
firebase deploy --only hosting
```

### Deploy automatically from GitHub

Run `firebase init hosting:github` in the repo root. It adds GitHub Actions workflows and a service-account secret to the repo. When asked:

- Build script: `cd app && npm ci && npm run build`
- Output / public directory: `app/dist`
- Single-page app rewrites: keep the existing `firebase.json` (do not overwrite it)

The build in CI needs your `VITE_*` values: add them as GitHub repository secrets and pass them as `env:` on the build step, or the fallbacks from `catalog.js` are used.

## Notes

- The admin password is checked in the browser only. Protect the `orders` collection with Firestore security rules.
- Razorpay is charged as total x 100 paise; on payment success the order is saved to Firestore `orders`.
