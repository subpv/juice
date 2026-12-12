<div align="center">

# Juice 🍊

**Your own music streaming service – your files, your server, your apps.**

A private music player for you and a friend. Upload your music once, then listen on Android, Windows, Linux and in any browser –
with synced lyrics, offline downloads, playlists and a clean dark design.

<img src="docs/screenshots/desktop-home.jpg" alt="Juice on the desktop: home screen" width="860">

</div>

## What it looks like

<table>
<tr>
<td align="center"><img src="docs/screenshots/phone-home.jpg" alt="Home" width="200"><br><sub>Home – jump back in, recently added</sub></td>
<td align="center"><img src="docs/screenshots/phone-songs.jpg" alt="Songs" width="200"><br><sub>Songs – sort, filter normal / live</sub></td>
<td align="center"><img src="docs/screenshots/phone-now.jpg" alt="Now playing" width="200"><br><sub>Now playing</sub></td>
<td align="center"><img src="docs/screenshots/phone-lyrics.jpg" alt="Synced lyrics" width="200"><br><sub>Lyrics that follow the song</sub></td>
</tr>
</table>

<table>
<tr>
<td><img src="docs/screenshots/desktop-songs.jpg" alt="Songs on the desktop" width="420"></td>
<td><img src="docs/screenshots/desktop-lyrics.jpg" alt="Lyrics on the desktop" width="420"></td>
</tr>
<tr>
<td><img src="docs/screenshots/desktop-albums.jpg" alt="Albums on the desktop" width="420"></td>
<td><img src="docs/screenshots/phone-playlists.jpg" alt="Playlists" width="200"></td>
</tr>
</table>

> The screenshots use made-up artists and generated cover art.

## Features

**Listening**
- Songs, Albums, Artists, Playlists, Liked songs and search; queue with shuffle and repeat
- Artist pages merge spelling variants; **producers** are listed as artists too ("Juice WRLD, Max Chris")
- **Live tag**: mark songs as live versions (guessed from "(Live …)" in the title), filter Songs by All / Normal / Live
- Crossfade and a per-playlist "smooth blend" transition, volume evening between loud and quiet songs
- Media keys, lock-screen controls, Android Auto browsing (not yet tested on a car)

**Lyrics**
- Synced lyrics with the current line highlighted, tap a line to jump there
- Paste lyrics without times and Juice **fits them to the song automatically** (speech recognition + text matching, runs on your own server)
- Import `.lrc` files, search online, or let the server write lyrics itself (optional)

**Audiobooks**
- Own tab, remembers where you stopped, "Continue listening" on the home screen

**Your library**
- Upload by drag & drop or file picker, big files in resumable chunks; tags, covers and `Artist - Title.mp3` file names are understood
- Edit tags and covers in the app, find duplicate songs, per-user playlists and likes
- **Offline downloads** on every device

**Apps**
- Android (signed APK, installed and updated by [BrochStore](https://store.maidev.dk)), Windows and Fedora desktop apps, and the web page in any browser
- The desktop apps open your server's own copy of the interface, so they update together with the server

## How it works

```
 Android · Windows · Fedora · browser
              │  HTTPS (login required for everything)
              ▼
   Juice server (Node, one Docker container)
   ├─ your music folder  (files stay as they are)
   ├─ SQLite database    (tracks, playlists, lyrics, play history)
   └─ optional: ffmpeg (loudness) + whisper.cpp (lyrics timing)
```

Only two people use it (the owner and one friend), so it is deliberately simple: no streaming service, no tracking, nothing leaves your server.

## Run it yourself

The server runs as a single Docker image: `git.maidev.dk/marlo/juice`. Source: https://git.maidev.dk/marlo/juice
**[docs/TRUENAS.md](docs/TRUENAS.md)** explains step by step how to run it on TrueNAS SCALE (also fine for any other Docker host).
The API is described in **[docs/API.md](docs/API.md)**.

## Repository layout

| Folder | What is in it |
|---|---|
| `app/` | The interface (Preact + TypeScript + Vite), wrapped by [Capacitor](https://capacitorjs.com) for Android and [Tauri 2](https://tauri.app) for Windows / Fedora |
| `server/` | The Node server (accounts, upload, tag reading, streaming, lyrics) |
| `releases/` | The latest signed Android APK |
| `store/` | Name, description, icon and screenshots for BrochStore |
| `docs/` | API and TrueNAS guides, screenshots |

## Develop

```bash
cd server && npm install && npm run build
JUICE_USERS="owner:ownerpass1" JUICE_MUSIC_DIR=./music JUICE_DATA_DIR=./data JUICE_WEB_DIR=../app/dist PORT=8097 node dist/server.mjs
```

```bash
cd app && npm install && npx vite build
```

Open `http://localhost:8097` and sign in. Checks before a release: `npx tsc --noEmit` in both folders.

Desktop builds need Rust (`cd app && npx tauri build`); Android needs the Android SDK and JDK 21 (`npm run android:sync`).
Releases are built by Gitea Actions on https://git.maidev.dk/marlo/juice: pushing a tag `vX.Y.Z` runs `.gitea/workflows/store-release.yml` (signed APK on the Gitea release → BrochStore, and the Docker image). `desktop.yml` builds the Fedora rpm, `edge-image.yml` an `:edge` image from `main`.
