# TravelDesk — Android & iOS App Build Guide

Capacitor is configured in this repository (`capacitor.config.ts`) so you can build native **Android (.apk / .aab)** and **iOS (.ipa)** apps straight from the same TravelDesk codebase.

## 1. Export / Clone this project
1. Click the **GitHub** button in AI Studio to push this repo to your GitHub account.
2. Clone it locally:
   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   npm install
   ```

## 2. Build the web bundle and add Android / iOS platforms
```bash
npm run build
npx cap add android
npx cap add ios
npm run cap:sync
```

## 3. Build Android APK / Google Play AAB (Windows / Mac / Linux)
1. Install **Android Studio**.
2. Open the Android project:
   ```bash
   npm run cap:android
   ```
3. Wait for Gradle sync to finish.
4. For testing APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. For Play Store release: **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)**.

## 4. Build iOS App for App Store (Mac only)
1. Install **Xcode** from the Mac App Store.
2. Open the iOS project:
   ```bash
   npm run cap:ios
   ```
3. Select your Apple Developer Team under **Signing & Capabilities**.
4. Connect an iPhone or choose a Simulator, then click **Run** (or **Product → Archive** to upload to TestFlight / App Store Connect).

## 5. Updating the app after web changes
Whenever you update TravelDesk code:
```bash
npm run build:mobile
```
This rebuilds `dist/` and syncs the updated assets into both `android/` and `ios/`.

## 6. Important note for Google Sign-In on native apps
After creating your Play Store / App Store app ID (`com.traveldesk.booking`), add your app's SHA-1 / SHA-256 fingerprints (Android) and URL scheme (iOS) in **Firebase Console → Project Settings** and add your production domain to **Authentication → Settings → Authorized domains**.
