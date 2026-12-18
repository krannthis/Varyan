# VARYAN security notes

## The honest part
An app that runs in a phone or browser can always be read by someone who wants to, so its code cannot be made unhackable or secret. What protects you is that **the real rules live on the server (Firebase)**, not in the app: who may read, write, verify or delete. Treat everything in the app as public. Never put a secret key in it.

## Already done in this repo
- Security rules (`firestore.rules`, `storage.rules`): people can only add their own listings and vendors, cannot mark them Verified, cannot edit other people's data, and every field has a size and type limit.
- Roles: owner, verifier and editor are enforced by the rules, not just hidden in the screens. Nobody can make themselves an admin.
- Text from users is escaped before it is shown, phone numbers and UPI IDs are cleaned and checked, photos are limited to images under 5 MB.
- Secrets stay out of git: `.gitignore` blocks service account keys and `GoogleService-Info.plist`.
- The bulk import script runs only on your computer with your private key, never in the app.

## Do these in the Firebase and Google consoles (only you can)
1. **Deploy the rules** after every change: `firebase deploy --only firestore:rules,storage`.
2. **Turn on App Check** (Build > App Check). It makes the database refuse requests that do not come from your real app. Use reCAPTCHA for the website and App Attest for iOS. Switch it from "monitor" to "enforce" once it shows only your own traffic.
3. **Restrict the web API key**: Google Cloud console > APIs and Services > Credentials > the browser key > Website restrictions: add `krannthis.github.io` (and your own domain later).
4. **Budget alert**: Google Cloud > Billing > Budgets, set an alert, so a surprise spike is noticed.
5. **Protect your accounts**: switch on 2-step verification for your Google (Firebase), GitHub and Apple accounts. Most real break-ins happen here, not in the code.
6. Keep the service account key file off shared drives, email and chat. If it ever leaks, delete it in Project settings > Service accounts and make a new one.
7. Phone sign-in: leave Firebase's SMS region policy limited to India (Authentication > Settings > SMS region policy) to reduce SMS-pumping abuse.

## Known limits
- Not tested against a real Firebase project yet: test the rules in the Firebase console Rules Playground, or with the emulator, before launch.
- `npm audit` lists high-severity items in build tools (`tar` in the Capacitor CLI and `grpc-js` in the import script). They run only on your computer while building or importing, and are not shipped inside the app. Update them when the maintainers publish fixes. The fix that npm offers now would upgrade the Firebase SDK itself, so do it only with a full test.
- Before launch, a paid security review or penetration test is worth it if you will hold real users' data.

## Approval before listing

Every property, business and professional (real estate agent, lawyer, valuer) starts as `pending` and `v == false`. Firestore rules only let the public read documents with `v == true`; owners also read their own, and admins read everything. An owner or verifier approves (`v: true`) or rejects (`st: 'rejected'`) from Account > Admin panel. After changing these rules, publish them in the Firebase console (Firestore > Rules).
