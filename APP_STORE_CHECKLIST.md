# VARYAN App Store upload checklist

Work through this in order. Items marked **check** are things Apple changes over time, so confirm them on the linked Apple page on the day you submit.

## 1. Accounts and agreements
- [ ] Apple Developer Program membership is active (about $99 a year). A company account needs a D-U-N-S number.
- [ ] In App Store Connect > Business, the Paid Apps agreement, bank and tax details are complete. Without them you cannot publish, even a free app that later adds paid features.
- [ ] Bundle ID is registered and matches Xcode and `capacitor.config.json` (`in.varyan.app` unless you changed it).

## 2. Build tools (check)
- [ ] Build with the Xcode and SDK version Apple currently requires. Since 28 April 2026 Apple requires Xcode 26 or later with the iOS 26 SDK. Apple's submit page now also mentions a newer SDK, so read https://developer.apple.com/news/upcoming-requirements/ before you archive.
- [ ] Deployment target is at least what Apple allows (Capacitor's default is fine).
- [ ] `npm run build`, `npx cap sync ios`, then archive from Xcode (Product > Archive).

## 3. Project settings in Xcode
- [ ] `GoogleService-Info.plist` added to the App target.
- [ ] URL scheme from `REVERSED_CLIENT_ID` added (needed for phone sign-in).
- [ ] Info.plist has `NSPhotoLibraryUsageDescription` and `NSCameraUsageDescription` with plain-language reasons.
- [ ] If you turn on push-based phone verification: Push Notifications capability, Remote notifications background mode and an APNs key in Firebase.
- [ ] App icon set generated from `assets/icon-only.png` (1024 x 1024, no transparency).
- [ ] **Privacy manifest** (`PrivacyInfo.xcprivacy`): Apple requires approved reasons for certain system APIs used by your code and by third-party SDKs when you upload. Capacitor and Firebase ship their own manifests, but check any extra plugin you add. Capacitor's guide: https://capacitorjs.com/docs/ios/privacy-manifest

## 4. App Store Connect listing
- [ ] Name, subtitle, description, keywords, support URL, marketing URL.
- [ ] **Privacy policy URL** live (host `public/legal.html`, for example on Firebase Hosting). Have a lawyer review it first.
- [ ] Screenshots for the required iPhone sizes. Use the Home, Discover, Verify, Estimate and 5D Home screens. Show only features that work in the iOS build.
- [ ] Age rating questionnaire answered (Apple updated the questions in 2026, so answer them fresh).
- [ ] Category: Lifestyle or Business. Pick the one that matches how you describe the app.
- [ ] Price: free.

## 5. App Privacy answers
Answer from what the app does today, and update them if it changes.
- [ ] Phone number: collected, linked to the user, used for app functionality (sign-in).
- [ ] User content: listings, photos, ratings, businesses: collected, linked to the user, used for app functionality.
- [ ] Contacts, location, health, financial data: none collected.
- [ ] Tracking: none. No advertising SDKs.
- [ ] Payments: VARYAN does not collect or hold money. UPI opens the user's own UPI app to pay the supplier. Do not describe it as a payment service.

## 6. Review readiness
- [ ] Sign-in is optional. Browsing works without it (guideline 5.1.1).
- [ ] Delete account works from Account (guideline 5.1.1(v)). Test it with a throwaway account.
- [ ] Report and Block user are on every user-posted card (guideline 1.2). Someone is named to read the Firestore `reports` collection and act within 24 hours.
- [ ] Review notes include: a test phone number and its code (add it as a Firebase test number), how the Verified badge is awarded, how reports are handled, and that payments go straight to suppliers through the user's UPI app (VARYAN holds no money).
- [ ] Material prices in the app are labelled as reference prices from named sources, and the estimate screens say they are planning figures. Keep it that way: Apple rejects apps that present guesses as facts.
- [ ] My Plan: plan reading needs Claude and is only available in the web artifact. In the iOS build it shows a "not available" message and lets users type rooms by hand. Either accept that or hide the upload box in the iOS build before you submit.
- [ ] Supplier phone numbers and UPI IDs shown in the app are ones the supplier chose to publish.

## 7. Upload and test
- [ ] Upload from Xcode (Product > Archive > Distribute App > App Store Connect).
- [ ] Fix any email from Apple about missing API declarations or privacy manifest entries, then upload a new build.
- [ ] Install the build through TestFlight on at least one real iPhone. Test: sign-in with OTP, add a listing with a photo, delete account, cart and UPI hand-off, 5D Home.
- [ ] Select the build in the version page, answer export compliance (the app uses only standard HTTPS, so choose the standard-encryption exemption), then Submit for Review.

## 8. After approval
- [ ] Choose manual or automatic release.
- [ ] Watch crash reports and the `reports` collection daily for the first two weeks.
