# Juice 🍊

Personal music streaming — your own files on your own TrueNAS SCALE server (`juice.maidev.dk`).

* `app/` – one codebase (Preact + TypeScript + Vite) shipped as
  * **Windows / Fedora Linux** via [Tauri 2](https://tauri.app)
  * **Android** via [Capacitor](https://capacitorjs.com)
  * plain web (works in any browser too)
* `server/` – Node server (accounts + invite sign-up, upload, tag reading, streaming); `Dockerfile` bundles it with the web app
* `docs/API.md` – the API · `docs/TRUENAS.md` – **how to run it on TrueNAS SCALE**

## Develop

```bash
cd app
npm install
npm run dev          # http://localhost:5173 — click "Try demo mode" (no server needed)
```

## Desktop builds (Tauri)

Needs Rust. Fedora: `sudo dnf install webkit2gtk4.1-devel openssl-devel librsvg2-devel libappindicator-gtk3-devel`.
Windows: WebView2 + MSVC build tools.

```bash
npm run tauri dev
npm run tauri build   # Windows: .exe/.msi · Fedora: .rpm/.AppImage
```

## Android (Capacitor)

Needs Android SDK + JDK 21. The `app/android` project is committed; the latest signed APK is in `releases/` (and at `/app/juice.apk` on your server).

```bash
npm run build
npx cap add android   # once
npm run android:sync
npx cap open android  # run / build APK from Android Studio
```
Launcher icons were generated into `app/src-tauri/icons/android/` — copy them into `android/app/src/main/res/`.

## Features (v0.1)
Two user accounts, uploading (drag & drop / file picker, shared library), artist profiles that merge spelling variants,
Songs / Albums / Artists / Playlists / Liked songs / search, queue with shuffle + repeat,
now-playing screen, OS media controls (lock screen, media keys), login against the server, offline demo mode.
