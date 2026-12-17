# VARYAN iOS app (Capacitor + Firebase)

Same app as the web version, now with its own backend and an iOS shell.

| Piece | What it uses |
|---|---|
| App code | `src/app.js` (the UI and logic) and `index.html` |
| Backend adapter | `src/backend.js` (Firestore database, phone OTP sign-in, Storage photos) |
| Security | `firestore.rules`, `storage.rules` |
| iOS shell | Capacitor (`capacitor.config.json`) |
| Legal template | `public/legal.html` (must be reviewed by a lawyer) |

Without a Firebase config the app runs in **demo mode** (sample data, no sign-in). Try it any time with `npm run dev`.

## 1. Firebase (free Spark plan is enough to start)

1. Go to console.firebase.google.com, create a project, and pick the Mumbai region (asia-south1) for Firestore and Storage.
2. Build > **Authentication** > Sign-in method > enable **Phone**. Real SMS codes are billed per message and need the Blaze (pay as you go) plan; test numbers are free. Full free-plan steps are in `FIREBASE_SETUP.md`. Add test numbers while developing.
3. Build > **Firestore Database** > Create. Build > **Storage** > Get started.
4. Project settings > Your apps > add a **Web app**. Copy the config into `src/firebase-config.js`. Also set `SUPPORT_EMAIL` and `LEGAL_URL` there.
5. Add an **iOS app** with bundle ID `in.varyan.app` (change it everywhere if you pick another). Download `GoogleService-Info.plist`. It goes into Xcode in step 3.
6. Deploy the rules: `npm i -g firebase-tools && firebase login && firebase use --add && firebase deploy --only firestore:rules,storage`.
7. **Make yourself admin**: sign in once in the app, copy your user ID from Authentication > Users, then in Firestore create the document `admins/<your uid>` with the field `role` = `owner`. Add others later from Account > Admin panel. Admins can approve verifications and add or remove tiles.

## 2. Build the web code and add iOS (needs a Mac with Xcode)

```
npm install
npm run build
npx cap add ios
npm run sync
npm run ios        # opens Xcode
```

## 3. In Xcode

1. Drag `GoogleService-Info.plist` into the **App** group (tick "Copy items" and the App target).
2. Signing & Capabilities: choose your Apple developer team. Set the bundle ID.
3. Add the **URL scheme** needed by phone sign-in: open the plist, copy `REVERSED_CLIENT_ID`, then App target > Info > URL Types > add it.
4. Info.plist: add `NSPhotoLibraryUsageDescription` ("Add photos to your property listings") and `NSCameraUsageDescription` ("Take photos for your listings").
5. For push-based phone verification on a real device, enable **Push Notifications** and **Background Modes > Remote notifications**, and upload an APNs key in Firebase (Project settings > Cloud Messaging). Without this, iOS falls back to a reCAPTCHA step.
6. App icon: the finished 1024x1024 icon is in assets/icon-only.png. After step 30 (cap add ios), run: npx @capacitor/assets generate --ios (it fills the AppIcon set in Xcode Assets). Otherwise drag assets/icon-only.png into AppIcon in Assets.

If no Mac is available, a cloud build service such as Codemagic can build and upload the app. You still need the Apple developer account.

## 4. App Store

A full step-by-step list is in `APP_STORE_CHECKLIST.md`.

1. Apple Developer Program (about $99/year). A company needs a D-U-N-S number.
2. App Store Connect > New app. Fill name, subtitle, description, keywords, screenshots (6.9" and 6.5" iPhone), support URL, **privacy policy URL** (host `public/legal.html`, for example on Firebase Hosting), age rating.
3. **App Privacy** answers: phone number (linked to user, app functionality), user content (listings, photos, ratings), no tracking.
4. In **App Review notes** give a test phone number plus its code (add it as a Firebase test number) and explain the Verified badge and how reports are handled.
5. Upload from Xcode (Product > Archive), test with TestFlight, then submit for review.

## Built in for App Review

- Browse without signing in; sign-in appears only when someone adds, rates or saves (guideline 5.1.1).
- Delete account in Account (removes sign-in, listings, businesses, entries, ratings, private lists) (5.1.1(v)).
- Report on every user-posted card, and Block user (guideline 1.2). Reports land in the Firestore `reports` collection. **You must check it and act within 24 hours.**
- Privacy policy and terms template, support email in the Account screen.

## Before you submit

- The "Demo experience / sample data" note and the sample brokers, lawyers, valuers and dealers are placeholders. Apple dislikes fake listings, so either remove sample data (`P`, `D` and `SD` in `src/app.js`) or label it clearly. The pincode stats on Overview (1,248 / 386 / 72 / 18) are placeholders too, so replace them with real counts or remove them.
- "Verified" must be backed by a real process you can describe in your terms.
- The VARYAN name: see the trademark note from earlier (VERYAN, VARYN). Get an attorney's opinion first.
- Google Maps links open in the browser. Do not copy Google Places data into your database.
