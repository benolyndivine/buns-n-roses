# Buns N Roses — iOS App Setup (Xcode + SwiftUI + Firebase)

This folder contains the native SwiftUI iOS wrapper for **Buns N Roses** (`com.divine.bunsnroses`), pre-configured with your `GoogleService-Info.plist` (`buns-n-roses` Firebase project) and the bundled web app in `BunsNRoses/www/`.

> **Note:** Building and installing an iOS app onto an iPhone requires **Xcode on macOS** (or a macOS cloud builder). You can also install the live web app immediately on iPhone without a Mac via Safari → **Share** → **Add to Home Screen**.

## 1. Sync the Latest Web Build into iOS

Whenever you update the React app (run on Windows or Mac):

```bash
npm run ios:sync
```

This runs `vite build` and copies `dist/` into `ios/BunsNRoses/www/`.

## 2. Create / Open the Xcode Project (on Mac)

1. Open **Xcode** → **File > New > Project...** → **iOS > App**.
2. Set:
   - **Product Name:** `BunsNRoses`
   - **Bundle Identifier:** `com.divine.bunsnroses` (must match `GoogleService-Info.plist`)
   - **Interface:** `SwiftUI`
   - **Language:** `Swift`
3. Replace/add the files from `ios/BunsNRoses/` into your Xcode target:
   - `BunsNRosesApp.swift` (contains `AppDelegate` + `FirebaseApp.configure()`)
   - `ContentView.swift` (full-screen `WKWebView` loading `www/index.html` via `bnr-app://localhost/`)
   - `GoogleService-Info.plist` (ensure target membership is checked)
   - `Info.plist` (or merge its keys into Target Info)
   - `www` folder — drag `ios/BunsNRoses/www` into Xcode and select **Create folder references** (blue folder icon) with your app target checked.

## 3. Add Firebase iOS SDK (Swift Package Manager)

1. In Xcode, select **File > Add Package Dependencies...**
2. Enter:
   ```
   https://github.com/firebase/firebase-ios-sdk
   ```
3. Choose the latest SDK version and add `FirebaseCore` (and `FirebaseAnalytics` if desired) to your `BunsNRoses` target.

## 4. Run on iPhone

1. Connect your iPhone (or choose an iOS Simulator).
2. Select your Apple Developer Team under **Signing & Capabilities**.
3. Press **Run (⌘R)**. The app launches full-screen and syncs live with Firestore (`buns-n-roses`).
