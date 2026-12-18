# Host VARYAN on Firebase Hosting (free) so the GitHub repo can be private

Why: GitHub Pages on a free account needs a public repo. Firebase Hosting is free on the Spark plan and
lives in the same project (`varyan-75ebb`), so the site becomes https://varyan-75ebb.web.app and the code can be private.
That address is already in the Firebase authorized domains list.

## One-time (on your computer, about 5 minutes)

1. Install Node 22 and run `npm install -g firebase-tools`.
2. `firebase login` (opens your browser, sign in with the Google account that owns the project).
3. In the repo folder: `npm ci && npm run build && firebase deploy --only hosting`.
4. Open https://varyan-75ebb.web.app and check the app loads and you can sign in.

## Updating later

`npm run build && firebase deploy --only hosting`. Rules are deployed separately with `firebase deploy --only firestore:rules`
(or pasted in the console).

## After it works: make the repo private

GitHub > Repository Settings > General > Danger Zone > **Change visibility > Make private**.
The old https://krannthis.github.io/Varyan/ address stops working, so switch these first:
- `LEGAL_URL` in `src/firebase-config.js` to `https://varyan-75ebb.web.app/legal.html`
- the privacy policy link in the App Store and Play Console listings
