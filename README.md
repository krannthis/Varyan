# VARYAN: Discover. Verify. Own.

Property discovery app: listings (buy/rent), brokers, property lawyers, valuers,
government offices and construction suppliers by area and pincode.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Data modes
- **Standalone (GitHub Pages / local):** listings, businesses and saved items are stored in the
  browser's `localStorage`. Photo upload is disabled.
- **Claude artifact:** when run inside Claude, shared storage (`db`), user identity and photo
  uploads are used automatically.

## Deploy to GitHub Pages
Push to `main`. The workflow in `.github/workflows/pages.yml` publishes the site.
Then enable it: **Settings → Pages → Source: GitHub Actions**.

## Structure
- `index.html` – markup and dialogs
- `styles.css` – light/dark theme
- `app.js` – data, rendering, actions
