# VARYAN: Discover. Verify. Own.

Property discovery app: listings (buy/rent), real estate agents, property lawyers, valuers,
government offices and construction suppliers by area and pincode, with dealer
brands, prices, ratings, a documents checklist and admin-managed tiles.

## Run locally
```
npm install
npm run dev
```
Without a Firebase config the app runs in **demo mode** (sample data, no sign-in, nothing is saved).

## Real backend and iOS App Store
Firebase (phone sign-in, Firestore, Storage) plus a Capacitor iOS shell.
Full steps: see [IOS_SETUP.md](IOS_SETUP.md). Security rules are in `firestore.rules` and `storage.rules`.

## GitHub Pages
Push to `main`. `.github/workflows/pages.yml` builds with Vite and publishes `dist/`.
Enable it once: **Settings > Pages > Source: GitHub Actions**.

## Structure
- `index.html`: markup, styles and dialogs
- `src/app.js`: data, rendering and actions
- `src/backend.js`: Firebase adapter (auth, database, photos)
- `src/firebase-config.js`: your Firebase settings, support email, legal URL
- `public/legal.html`: privacy policy and terms template (needs legal review)
