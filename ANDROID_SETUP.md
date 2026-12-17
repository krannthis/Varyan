# VARYAN on Android

The Android project is already in this repo (`android/`), made with Capacitor from the same code as the website and iOS app. Package name: `in.varyan.app`. It has not been built or run by the person who wrote this guide, so expect to fix small things on the first build.

## What you need (on your own computer, Windows, Mac or Linux)
- **Android Studio** (free, developer.android.com/studio). It installs the Android SDK and the Java it needs.
- **Node.js** (already needed for this repo).
- For the Play Store: a **Google Play Console** developer account (one-time fee, about USD 25). New personal accounts have to run a closed test with a minimum number of testers for a minimum time before public release. Check Google's current rules in Play Console on the day.

## 1. Connect Firebase to the Android app
1. The Android app `varyan-android` (package `in.varyan.app`) is already registered in the Firebase project `varyan-75ebb`. If you ever need to redo it: Project settings > Your apps > **Add app > Android**.
2. Package name must stay `in.varyan.app` (it matches `android/app/build.gradle`).
3. In Project settings > Your apps > `varyan-android`, click **google-services.json** to download it, and put it in `android/app/`. It is ignored by git on purpose; keep it only on your computer.
4. Add your signing fingerprints: Project settings > your Android app > **Add fingerprint**. You need the SHA-1 and SHA-256 of every key you build with.
   - Debug key (for testing from Android Studio): in a terminal, `cd android && ./gradlew signingReport` (on Windows `gradlew signingReport`). Copy the SHA-1 and SHA-256 under `Variant: debug`.
   - Release key: see section 4. Also add the **Play app signing** fingerprints from Play Console > Setup > App signing, once you upload to Play.
5. Phone sign-in on Android uses Play Integrity. In Firebase > Authentication, keep Phone enabled and keep India (IN) in the SMS region policy. Test numbers work without sending SMS.

## 2. Build and run on a phone or emulator
```
npm install
npm run android        # builds the web code, syncs it into android/, opens Android Studio
```
In Android Studio: wait for Gradle sync, plug in a phone with USB debugging on (or create an emulator in Device Manager), then press **Run**.

After you change the web code, run `npm run sync:android` and run again.

## 3. Share a test build (no Play Store needed)
Android Studio > **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Send the `.apk` (under `android/app/build/outputs/apk/`) to testers; they must allow installs from unknown sources. A debug APK is for testing only.

## 4. Release for the Play Store
1. Make a release key (keep it safe and backed up; if you lose it you cannot update the app under the same key without Play app signing):
   `keytool -genkey -v -keystore varyan-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias varyan`
   Never commit the `.jks` file or its password (they are in `.gitignore`).
2. Android Studio > **Build > Generate Signed App Bundle / APK > Android App Bundle**, pick that key, build the release bundle (`.aab`).
3. Before each release, raise `versionCode` (a whole number, +1 each time) and `versionName` in `android/app/build.gradle`.
4. Play Console > Create app > upload the `.aab` to Internal testing first, then Closed testing, then Production. Turn on **Play app signing** when asked.

## 5. Before you submit
- Replace the default Capacitor **app icon and splash**: in Android Studio, right-click `app/res` > New > Image Asset. Use the VARYAN pin icon.
- Fill the Play listing: description, screenshots (phone), feature graphic (1024x500), app category, contact email, and a **privacy policy URL** (https://krannthis.github.io/Varyan/legal.html).
- Complete **Data safety** (what you collect: phone number, listings and photos the user adds; it is processed by Google Firebase) and the **content rating** questionnaire.
- The app lets users create accounts, so Play requires an **account deletion** option and a web link for deleting data; the app has Delete account under Account. Check Google's current account-deletion rules.
- Target API level: this project targets API 36. Google raises the minimum every year; check Play Console on the day.
- In Firebase, turn on **App Check** with Play Integrity before launch (see SECURITY.md).
