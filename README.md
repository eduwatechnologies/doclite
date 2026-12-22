# DocLite

Expo SDK 54, NativeWind, Reanimated.

    npm install
    npx expo run:android        # phone connected, Android Studio installed

No Android Studio? Build an installable APK in the cloud (free Expo account):

    npx eas-cli@latest build --profile preview --platform android

Expo Go will not work, because the scanner is native code.

Still to do: ads (needs your AdMob IDs), Pro purchase (needs Play Console and RevenueCat keys), OCR, signatures, merge and password tools.

Before publishing, change the package name in app.json if you want a different one.
