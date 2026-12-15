# Diet Crate

Meal-crate ordering site for Bangalore IT parks.

- **Website:** React + Vite (`src/`). Hosted on **Firebase Hosting** (project `diet-crate`).
- **Orders:** saved to **Cloud Firestore** (`orders` collection) when a customer pays.
- **Payments:** dummy (test) checkout by default. Add a Razorpay key to switch to real Razorpay.
- **Admin panel (`/admin`):** sign-in with **Firebase Authentication**, data from the **Node.js + Express API** in `server/` (orders list, status updates, **Download Excel**).
- **About us:** floating button on every page that opens a panel with the brand story, kitchen photos and what we serve.

```
Customer ──> Firebase Hosting (React site) ──> Firestore: create order (rules allow create only)
Admin ─────> /admin ── Firebase Auth sign-in ──> Express API (server/) ──> Firestore (read / update / Excel export)
GitHub ────> push to main ──> GitHub Actions ──> build ──> Firebase Hosting
```

## Folder layout

| Path | What it is |
|---|---|
| `src/` | React site. Content (crates, prices, plans, menu, brand story) is in `src/data/catalog.js` |
| `src/data/gallery.js` | Photos / videos for the About us panel |
| `public/img/` | Food photos. Add restaurant/kitchen photos to `public/gallery/` |
| `server/` | Express API (`app.js`). `local.js` runs it as a normal Node server, `index.js` exports it as a Cloud Function |
| `firebase.json`, `.firebaserc` | Firebase Hosting / Firestore / Functions config for project `diet-crate` |
| `firestore.rules` | Security rules: the website may only **create** orders; nobody can read them from the browser |
| `.github/workflows/` | Auto-deploy to Firebase Hosting (live on `main`, preview URL on every PR) |

---

## 1. One-time Firebase setup (console.firebase.google.com → project `diet-crate`)

1. **Add a web app:** Project settings → General → Your apps → **Add app → Web**. Copy the config values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
2. **Firestore:** Build → Firestore Database → **Create database** → production mode → region `asia-south1 (Mumbai)`.
3. **Authentication (admin login):**
   1. Build → Authentication → **Get started**.
   2. Sign-in method → **Email/Password** → Enable → Save.
   3. Users → **Add user** → enter your admin email and a strong password.
   4. Put that email in `ADMIN_EMAILS` for the API (step 4). Only listed emails can open the admin panel. Anyone else who signs in gets "This account is not an admin".
   5. Forgot the password? Use **Forgot password?** on `/admin`, or reset it in the Users list.
   6. Authentication → Settings → **Authorized domains**: add your custom domain later (the `*.web.app` and `localhost` domains are already there).
4. **Install the Firebase CLI on your computer** (needs Node.js 20+):
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
5. **Deploy the Firestore rules** (run again whenever `firestore.rules` changes):
   ```bash
   firebase deploy --only firestore
   ```

## 2. Run it on your computer

```bash
npm install
cp .env.example .env.local          # paste the Firebase web config values from step 1.1
npm run dev                          # site on http://localhost:5173
```

The admin panel also needs the API running (second terminal):

```bash
cd server
npm install
cp .env.example .env                 # set ADMIN_EMAILS
# credentials for local runs: Firebase console > Project settings > Service accounts > Generate new private key
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json   # never commit this file
npm run dev                          # API on http://localhost:8787 (Vite forwards /api to it)
```

**Testing without touching real data:** `npm run emulators` starts local Auth + Firestore emulators. Set `VITE_USE_EMULATORS=true` in `.env.local`, and run the API with
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 ADMIN_EMAILS=you@example.com npm run dev` (no service account needed).

## 3. Connect GitHub to Firebase (auto-deploy)

The workflows in `.github/workflows/` are already in the repo. They need one secret and a few variables:

1. **Service account secret (recommended way):** on your computer, in this repo folder, run
   ```bash
   firebase init hosting:github
   ```
   Choose repo `Dgprekshith/diet-crate`. The CLI creates a service account and saves it as the GitHub secret **`FIREBASE_SERVICE_ACCOUNT_DIET_CRATE`**. When it asks to overwrite the workflow files, `firebase.json` or to set up a build script, answer **No** (they are already configured).

   *Manual alternative:* Google Cloud console → IAM → Service accounts → create one with the **Firebase Hosting Admin** and **API Keys Viewer** roles → Keys → Add key (JSON). Then GitHub repo → Settings → Secrets and variables → Actions → **New repository secret** named `FIREBASE_SERVICE_ACCOUNT_DIET_CRATE`, value = the whole JSON file.
2. **Build variables:** GitHub repo → Settings → Secrets and variables → Actions → **Variables** tab → add
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` (Firebase web config values, these are public),
   and optionally `VITE_API_URL`, `VITE_RAZORPAY_KEY`, `VITE_GA_ID`, `VITE_WHATSAPP`, `VITE_PHONE_DISPLAY`, `VITE_EMAIL`.
3. Push / merge to `main` → the **Deploy to Firebase Hosting on merge** action builds and publishes to `https://diet-crate.web.app`. Every pull request gets its own preview URL posted as a PR comment.

Manual deploy from your computer at any time: `npm run build && firebase deploy --only hosting`.

## 4. Where the Express API runs

Firebase can only run Express (Cloud Functions) on the **Blaze** (pay-as-you-go) plan. The code is the same either way:

- **Free, now: Render** ([render.com](https://render.com), connects to GitHub too)
  1. New → Web Service → pick this repo. Root directory `server`, build `npm install`, start `npm start`.
  2. Environment: `ADMIN_EMAILS=you@example.com` and `FIREBASE_SERVICE_ACCOUNT=<the service account JSON on one line>`.
  3. Set the GitHub variable `VITE_API_URL` to the Render URL (e.g. `https://diet-crate-api.onrender.com`) and redeploy the site.
  The free instance sleeps when idle, so the first admin load after a break takes ~30 s.
- **Later, on Blaze: Firebase Functions**
  1. `cp server/.env.example server/.env` and set `ADMIN_EMAILS`.
  2. In `firebase.json`, add this rewrite **before** the `"**"` one:
     `{ "source": "/api/**", "function": { "functionId": "api", "region": "asia-south1" } }`
  3. `firebase deploy --only functions,hosting` and remove the `VITE_API_URL` variable (the API is then on the same site).

## 5. Orders in Microsoft Excel

On `/admin`, **⬇ Download Excel** exports every order to an `.xlsx` file (date, customer, location, items, plan, Jain, amount, status, payment ID, notes) with a filterable header. Open it in Excel, or save it to OneDrive to share with your team.

Want a sheet in Excel Online that updates by itself? That is a later add-on: register an app in Microsoft Entra (Azure), give it Microsoft Graph `Files.ReadWrite`, and have the API append a row to a workbook on OneDrive after each order. It needs a Microsoft 365 account and the API running on Blaze or Render.

## 6. Payments

- No `VITE_RAZORPAY_KEY` set → **dummy checkout** (UPI / Card / Netbanking screens, "Pay" succeeds, "Simulate failed payment" fails). Orders are saved with `paymentMode: "test"` and a `pay_TEST…` id. No money moves.
- Set `VITE_RAZORPAY_KEY=rzp_test_…` to try real Razorpay test mode, then `rzp_live_…` to go live. Before going live, add server-side order creation and signature verification to the API.

## 7. Changing content

- **Crates, prices, plans, menu, IT parks, brand story:** `src/data/catalog.js`.
- **About panel photos:** put files in `public/gallery/` and list them in `src/data/gallery.js` (`{ src: "/gallery/kitchen-1.jpg", caption: "Morning prep" }`). YouTube links and `.mp4` files work in `videos`.
- **WhatsApp number, phone, email:** `.env.local` / GitHub variables (`VITE_WHATSAPP`, `VITE_PHONE_DISPLAY`, `VITE_EMAIL`).
- **Colours / fonts:** top of `src/styles/style.css`.
