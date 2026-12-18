# Connect VARYAN to a free Firebase database

Until this is done the web app runs in demo mode (sample data, nothing saved). Firebase is the shared database, so listings and vendors you add show up for everyone. There is no server to run.

## 1. Create the project (about 10 minutes, no card needed)
1. Open console.firebase.google.com and click **Create a project**. Name it `varyan`. Turn Google Analytics off for now.
2. **Build > Firestore Database > Create database.** Choose region **asia-south1 (Mumbai)**, start in **production mode**.
3. **Build > Authentication > Get started > Sign-in method.** Enable **Phone**.
   - Real SMS codes are billed per message and need the Blaze plan. Until then, open the Phone provider, scroll to **Phone numbers for testing** and add a number with a fixed 6-digit code (for example +91 90000 00001 and 123456). Testers use that number to sign in at no cost.
4. **Project settings (gear icon) > Your apps > Web (`</>`).** Register an app called `varyan-web`. Copy the `firebaseConfig` values.
5. Open `src/firebase-config.js` and paste them over the `YOUR_...` values. Also set `SUPPORT_EMAIL` and `LEGAL_URL`. These values are not secrets: the rules in step 6 protect the data.
6. Photos use **Build > Storage**. Check on that page whether the free Spark plan lets you create a bucket. If it asks for Blaze, skip photos for now. Listings and vendors work without them.

## 2. Allow your website to sign in
**Authentication > Settings > Authorized domains > Add domain:** `krannthis.github.io`. Add your own domain later if you buy one.

## 3. Deploy the security rules
```
npm i -g firebase-tools
firebase login
firebase use --add        # pick the varyan project
firebase deploy --only firestore:rules,storage
```
(If Storage is not set up, use `--only firestore:rules`.)

## 4. Make yourself the first owner
Open the app, sign in once, then copy your user ID (in the app: Account > Copy my user ID, or from **Authentication > Users**). In **Firestore Database** create the collection `admins` with a document whose ID is that user ID, and add the field `role` = `owner` (text).

After that, add your team from inside the app: **Account > Admin panel > Team**. Ask each person to sign in, tap **Copy my user ID** and send it to you. Roles:
- **Owner**: everything, and manages the team. You cannot remove yourself, so there is always an owner.
- **Verifier**: verifies listings, handles reports.
- **Editor**: adds and removes tiles on the home screen.

Run `firebase deploy --only firestore:rules` again after updating the app, because the rules changed.

## 5. Publish
Build and deploy with `npm run build && firebase deploy --only hosting` (see HOSTING.md). The site is https://varyan-75ebb.web.app.

## 6. Add many vendors and properties at once
1. In Firebase **Project settings > Service accounts > Generate new private key.** Save the file outside this folder (it gives full access to your database, so never commit or share it).
2. `export GOOGLE_APPLICATION_CREDENTIALS=/path/to/that-key.json`
3. Copy `data/dealers.sample.csv` to `data/dealers.csv` and fill in your rows. Allowed categories and areas are checked for you. Do the same for `data/listings.sample.csv` to `data/listings.csv`.
4. Check first, nothing is written: `npm run import:dealers`
5. Write them: `node scripts/import.mjs dealers data/dealers.csv --commit` (same for listings).

Rules of the import:
- Rows with a mistake stop the whole run and print the row number.
- Running the same file again updates the same records instead of duplicating them.
- Set `verified` to `yes` only for vendors and properties you have actually checked. `no` shows them without the Verified badge.
- Only add businesses and properties you have the right to list. Phone numbers and UPI IDs should be ones the owner has agreed to publish.
- Delete the SAMPLE rows from the database before launch.

## Free plan limits to watch
- Firestore free quota: 1 GiB stored, 50,000 reads and 20,000 writes per day.
- Today the app loads up to 500 vendors, 300 listings and 1,000 entries each time it opens, and every document counts as a read. That is about 1,800 reads per visit, so roughly 25 visits a day would use the whole free read quota. With a few hundred records this is fine for a demo. Before a public launch the app should load by area and in pages. Ask for this change when you have more than about 200 records.
- In Google Cloud console, restrict the web API key to your website addresses (APIs and Services > Credentials), and set a budget alert if you move to Blaze.
