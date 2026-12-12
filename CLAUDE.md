# Juice – notes for Claude

Personal music streaming for the owner + one friend. Server on TrueNAS SCALE (`juice.maidev.dk`), apps for Android, Windows, Fedora.

## Layout
- `app/` – Preact + TypeScript + Vite UI. Wrapped by Capacitor (`app/android`) and Tauri (`app/src-tauri`).
  - `src/store.ts` state + player/queue, `src/views.tsx` screens, `src/components.tsx`, `src/queue.tsx`, `src/feedback.tsx`, `src/api.ts`.
  - `src/clean.ts` pure tag clean-up, shared with the server.
- `server/src/index.ts` – single-file Node server (node:sqlite, busboy, music-metadata). Bundled with esbuild.
- `Dockerfile` bundles server + web app. `docs/API.md`, `docs/TRUENAS.md` are the references.

## Features worth knowing
- Home (play history in `plays` table), offline downloads (`app/src/offline.ts`, Cache Storage + blob URLs), lyrics + edit sheets (`app/src/edit.tsx`), crash reporter (`app/src/crash.ts` → feedback kind `crash`), crossfade/normalisation in `Player` (`store.ts`; levelling = Gentle/Balanced/Full in Settings, default Balanced: only loud songs are turned down, partially). Loudness is measured by ffmpeg (added to the Docker image); no ffmpeg = no normalisation, nothing else breaks.
- Android Auto: `JuiceBrowserService.java` (MediaBrowserService: Home/Playlists/Albums/Songs) + `AutoPlugin.java` + `app/src/auto.ts` bridge; audio stays in the WebView. Compiles, but NOT tested on a car/head unit (sideloaded apps also need Android Auto developer mode + "Unknown sources").
- Per-playlist transition (Default or Smooth blend) is `app/src/fxui.tsx` + `Player.maybeCrossfade`. No WebAudio on purpose: an equaliser/filter/echo graph made the sound stop on Android, so keep playback on plain `<audio>` elements.

- Audiobooks: `tracks.audiobook` flag (set in the album/song edit sheet), per-user bookmarks in `positions` (`/api/positions`). Player saves every 10 s / on pause / on track change, resumes 3 s earlier, no crossfade. Audiobooks are kept out of Songs/Albums/Artists (own "Audiobooks" tab in the library, view `audiobooks`) and appear under "Continue listening" on Home.
- Automatic lyrics: `server/src/index.ts` ("automatic lyrics") runs whisper.cpp (background writing for songs without lyrics is OFF by default since 0.6.13: only with `JUICE_AUTO_LYRICS=1`; otherwise whisper runs only on request – fitting pasted lyrics, per-song/Redo buttons) (built in the Dockerfile, model `small` downloaded once into `/data/whisper`) on songs without lyrics, one at a time at low priority; result stored with source `auto` only if no lyrics row exists, so own text is never replaced. Audiobooks and tracks outside 20 s–15 min are skipped; marking an album as Audiobook deletes its `auto` lyrics. `JUICE_TRANSCRIBE=0` turns it off; `JUICE_WHISPER_VAD=1` enables voice detection (off by default: it dropped words/repeats); `JUICE_WHISPER_LANG` fixes the language; `JUICE_WHISPER_MODEL`/`_THREADS`/`_BIN` tune it. Line building lives in `server/src/lyrics.ts` (whisper runs with `-ml 1` = a time per word; a "♪" or a pause ends a line; short lines are joined but never across a "♪"; line starts snap to the detected beat grid, off with `JUICE_BEAT_SNAP=0`; unit-tested with synthetic audio). Only tested here with a stub binary (the model host is unreachable from the dev container) – the real engine is verified by the Docker build + the NAS.
- Sync pasted lyrics: pasting text without timestamps (editor checkbox, or "Sync to the song" in the lyrics pane) calls `POST /api/tracks/:id/lyrics/align`; the server lets whisper listen (`listen()`, with the text as `--prompt`) and `alignText` in `server/src/lyrics.ts` matches the user's words to the heard words (fuzzy, tolerant of misheard/missing words, null if <35 % match), then beat-snaps. Only replaces the exact text that was asked about. Job state: `GET …/lyrics/align`. Stub-tested only.
- Live tag: `tracks.live` (NULL undecided, 0 studio, 1 live, 2 live official (green OFFICIAL tag), 3 live crowd (blue CROWD tag); API `live` boolean + `liveKind` official/crowd; set from a "(Live …)" title once, then only by the owner via the song/album edit sheet "Live version" checkbox); shown as a LIVE badge next to titles.
- Wrapped: `wrapped()` in `server/src/index.ts` (`GET /api/wrapped`, built from the `plays` table; only open in December, local time `JUICE_TZ`, default Europe/Copenhagen; `JUICE_WRAPPED_NOW=<ISO date>` fakes the date for testing) + `app/src/wrapped.tsx` (story cards, `wrappedOpen` signal; background music = the songs on screen, played by its own Audio element while the main player rests) + banner on Home when `/api/home` returns `wrapped`. Minutes are measured: each play has a key (`plays.pkey`) and the really listened seconds (`plays.secs`); the app keeps them in localStorage `juice.playlog` (saved every 3 s, sent every minute / on song change / when hidden / after being offline). Old plays without `secs` count as the whole song. Audiobooks are left out.
- Single sign-on (Authentik, OIDC + PKCE): `JUICE_OIDC_ISSUER`/`_CLIENT_ID` (see docs/TRUENAS.md). Server code in `server/src/index.ts` ("Single sign-on", routes `/api/auth/config|oidc/*`), login screen in `views.tsx` (`Login`, asks `/api/auth/config` for the typed server), return handling in `App.tsx` (`finishSso`: `?sso=` on web/desktop, `dk.maidev.juice://sso` via Capacitor Browser/App on Android; intent-filter in the manifest). With SSO on, password login/sign-up/change password answer 403. Tested here with a mock provider (web flow, PKCE, wrong nonce, single-use codes, account cap); NOT tested with a real Authentik, the Android return flow or the Tauri webview.
- Library tab bar (Songs/Albums/Artists/Playlists/Audiobooks, phone only): ONE `LibTabs` drawn by `App.tsx` (`.libbar`, over the top of the page area), not by the pages. Swiping moves a picture of the page (`makeGhost`) and the neighbour page (`showPeek`) underneath it; `holdTab` keeps the old tab lit until the new page has arrived.
- "Refresh library" = `POST /api/rescan` (waits for the scan, max 60 s) then reload; the server also scans every 15 min and at start.
- Media URLs use `?k=` media keys (HMAC of the session hash, `/api/auth/media`), not the login token; sessions are stored hashed (`tokenHash`). `?token=` only still works on stream/cover/artist image for old APKs.
- Background playback: in the background the phone throttles timers, so fades must never be needed to make sound. `startPlaying`/`load`/`maybeCrossfade` skip fades when `document.hidden` (a fade-in from volume 0 left the next song silent until the app was opened).
- Android media controls: never hand the MediaSession plugin an http artwork URL. Its native setMetadata downloads it and an IOException (offline) is rethrown by Capacitor as a RuntimeException = app crash. `coverData()` in `store.ts` turns the cover into a small JPEG data URL in JS instead.
- Pictures offline: `app/src/imgcache.ts` saves a 512 px copy of every cover + artist picture (Cache Storage `juice-img-v1`, after each library load; unused ones are pruned). `Img`/`Cover` in `components.tsx` switch to the saved copy when the server can't be reached (`offlineMode` in `store.ts`, set when loading the library fails with no connection) or an image fails. Artist picture list is kept in localStorage `juice.artimg`. Songs has a "Downloaded" filter chip. Offline the app must look exactly like online (no banners): only songs that aren't downloaded get darker text (`.unavail`), and tapping one shows "Not downloaded" and changes nothing (`playTapped` in `store.ts`; never jump to another song). Home and audiobook bookmarks are kept in localStorage (`juice.home`, `juice.pos`) so Home looks the same offline. Speed offline: `warmImages()` opens all saved pictures at once when offline is detected (a 5 s check of `/api/auth/config` also switches to offline mode when the server just doesn't answer); saving pictures runs only when the phone is idle.
- Escape (desktop) and the Android back button share `closeTop()` in `App.tsx`. Overlays (sheets, menus) must be drawn by `App`, not inside a page, or the player bar covers them.
- Chromecast was tried (0.6.16–0.6.18) and removed again: the Android app crashed on start with it. Do not re-add without a real device to test on.

## Check your work
- `cd app && npx tsc --noEmit && npx vite build`
- `cd server && npx tsc --noEmit && npm run build`
- UI testing: run the server locally (`JUICE_USERS="owner:ownerpass1" JUICE_MUSIC_DIR=… JUICE_DATA_DIR=… JUICE_WEB_DIR=../app/dist PORT=8097 node dist/server.mjs`), upload a few files via `POST /api/upload`, then drive the page with Playwright (preinstalled; screenshot at phone 390x844 and desktop 1280x800). There is no demo mode.

## "Read the feedback and implement it"
Users send feedback from the app (Settings / sidebar). The server turns each one into a GitHub issue labelled `feedback` in `subpv/juice`.
1. List open ones (REST only, GraphQL is blocked): `gh api "repos/subpv/juice/issues?labels=feedback&state=open&per_page=50" --jq '.[]|"#\(.number) \(.title)\n\(.body)\n---"'`
   Each issue has a `<!-- juice-feedback {json} -->` block: kind (bug/idea/other), user, screen, version, platform, nowPlaying.
2. For each: find the code, implement the smallest good change, run the checks above, and test the UI in a browser.
   Bugs first, then ideas. If a request is unclear or large, ask the owner instead of guessing. Do not remove features without asking.
3. Commit on the current claude/* branch with `Refs #N` in the message, push.
4. Comment on the issue with what changed and close it: `gh api -X POST repos/subpv/juice/issues/N/comments -f body=…` then `gh api -X PATCH repos/subpv/juice/issues/N -f state=closed`. Skip anything you did not finish; leave it open and say why.
5. Summarise to the owner. Offer a release (below) – do not release without being told to.
If no GitHub token is configured on the server there are no issues; the owner can paste `https://juice.maidev.dk/api/feedback.md` instead.

## Releasing
Version = what the owner says (e.g. 0.3.1). Start: `gh api -X POST repos/subpv/juice/actions/workflows/release.yml/dispatches -f ref=<branch> -f 'inputs[version]=X.Y.Z'`.
It builds the signed APK (secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD` already set) and pushes `ghcr.io/subpv/juice:latest` + `:X.Y.Z`.
Poll the run with `gh api repos/subpv/juice/actions/runs/ID`. Fetch the APK: `gh api repos/subpv/juice/releases/assets/ID -H "Accept: application/octet-stream" > releases/juice-X.Y.Z.apk` (find ID via `gh api repos/subpv/juice/releases`), replace the old APK in `releases/`, and send it to the owner.
The owner then runs `sudo docker pull ghcr.io/subpv/juice:latest` on TrueNAS and restarts the app. Installed Android apps show an "Update available" banner.
Never change the signing key; installed apps could no longer update.

## Desktop apps (Windows + Fedora)
Tauri 2 in `app/src-tauri`, bundling the same web UI. Built by `.github/workflows/desktop.yml` (manual dispatch with the version of an existing release; attaches `Juice_X_x64-setup.exe` and `Juice-X-1.x86_64.rpm` to release `vX`). Locally: `cd app && npx tauri build --bundles rpm` (needs libwebkit2gtk-4.1-dev, libgtk-3-dev, librsvg2-dev, libsoup-3.0-dev, patchelf).
The desktop app opens the server's own copy of the UI (`main.tsx` redirects to `juice.maidev.dk/?shell=desktop` when reachable), so it updates together with the server; the bundled UI is only an offline fallback. Reinstall is needed only if the native shell (`src-tauri`, `main.tsx` redirect) changes. Not yet tested inside the Tauri binary. Windows build is only verified by CI.

## Rules
- Everything except login needs an account; keep it that way. Never commit secrets, keystores or the invite code.
- The owner is not a developer: explain in plain language, give copy-paste commands one per code block.
