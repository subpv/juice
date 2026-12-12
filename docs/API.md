# Juice server API (v1 contract)

The app already speaks this; the TrueNAS server (next step) must implement it.
Base URL: `https://juice.maidev.dk`. All JSON. Auth = bearer token.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/login` | body `{username,password}` → `{token,user:{name}}`; `401` if wrong |
| GET | `/api/auth/config` | public: `{oidc,name}` – `oidc:true` means sign-in goes through single sign-on (Authentik) and password login/sign-up/password change answer `403` |
| GET | `/api/auth/oidc/start[?app=1]` | public: redirects to the provider (PKCE); `app=1` = the Android app, the return goes to `dk.maidev.juice://sso?code=…` |
| GET | `/api/auth/oidc/callback` | the provider sends the browser back here; creates the session and redirects to `/?sso=<one-time code>` |
| POST | `/api/auth/oidc/exchange` | body `{code}` → `{token,user:{name}}`; the code works once, for 60 s |
| GET | `/api/tracks` | → `[{id,title,artist,artists[],producers[],album,duration,year?,date?,genre?,trackNo?,discNo?,hasCover?,uploadedBy,added,lufs?,rev?}]` (`lufs` = measured loudness, `rev` set once tags/cover were edited) |
| GET | `/api/tracks/:id/stream` | audio with HTTP **Range** support |
| GET | `/api/tracks/:id/cover` | image |
| GET | `/api/playlists` | → `[{id,name,trackIds}]` (`liked` = Liked Songs) |
| PUT | `/api/playlists/:id` | body `{name,trackIds}` (upsert) |
| DELETE | `/api/playlists/:id` | |
| PATCH | `/api/tracks/:id` | edit tags (`title,artist,artists[],producers[],album,genre,date,year,trackNo,discNo`); stored in the DB, the audio file is untouched |
| PATCH | `/api/tracks` | same, for many: body `{ids:[…], …fields}` (album edit) |
| PUT | `/api/tracks/:id/cover` | raw PNG/JPEG body (≤12 MB); `?album=1` applies it to every song of the album |
| GET/PUT/DELETE | `/api/tracks/:id/lyrics` | `{text,synced,source}`; read order: saved → `.lrc`/`.txt` next to the file → embedded tags. Synced = LRC `[mm:ss.xx]` lines |
| POST | `/api/tracks/:id/lyrics/lookup` | asks lrclib.net (only on explicit request) and saves what it finds |
| POST | `/api/plays` | body `{trackId, key?, secs?, at?}`; the app reports a song after ~30 s of real listening. Newer apps send a `key` per play and send it again with the growing listened time `secs` (Wrapped minutes use it; plays without `secs` count as the whole song); `at` = when it was played (queued while offline) |
| GET | `/api/home` | → `{recent[],top[],plays}` track ids for the Home screen |
| GET | `/api/wrapped` | the yearly look-back (plays of the current year: minutes, top songs/artists/albums/genres, busiest day, streak). `{available:false}` outside December; `/api/home` carries `wrapped: <year>\|null` |
| POST | `/api/auth/password` | body `{current,next}`; signs out all other devices |
| GET/DELETE | `/api/auth/sessions` | list signed-in devices / sign out all others; `DELETE /api/auth/sessions/:id` signs one out |
| POST | `/api/upload/init` | chunked upload (big files; Cloudflare caps a request at 100 MB): body `{filename,size}` → `{id}`; then `PUT /api/upload/:id?offset=N` with raw bytes (`GET` → `{received}` to resume), then `POST /api/upload/:id/finish` with the tag fields as JSON |
| POST | `/api/feedback` | `kind` may be `crash` (automatic reports, deduped by `signature`, capped at 20/day) |
| GET | `/app/latest.json` | public: `{version}` = the version this server image was released as (desktop app reloads its interface when newer); 404 without `APP_VERSION`. The Android app is updated by BrochStore, the server serves no APK |
| POST | `/api/upload` | multipart: `file` + optional `title`,`artist`,`album` → the created track (same shape as `/api/tracks` items). `413` too big, `415` not audio |

- JSON endpoints: `Authorization: Bearer <token>`.
- `<audio>`/`<img>` can't send headers, so `stream`, `cover` and `GET /api/artists/image` accept `?k=<media key>`.
  `GET /api/auth/media` (bearer) → `{key}`: a key that opens only those three, per signed-in device, and stops working when that device is signed out.
  `?token=` is still accepted on those three for apps older than 0.6.26; every other route needs the header.
- Sessions are stored as SHA-256 of the token; responses carry `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`.
- CORS must allow the app origins: `tauri://localhost`, `http://tauri.localhost`,
  `https://tauri.localhost`, `http://localhost`, `https://localhost`, `capacitor://localhost`
  (allow `Authorization` + `Content-Type`, methods `GET,PUT,POST,DELETE`).
- Cloudflare: tunnels handle Range requests fine; large uploads are capped at 100 MB per request on free plans
  (chunk or upload via SMB/the server UI).

## Accounts
Two (or a few) accounts, created by the admin on the server (CLI/env, no public sign-up). Everyone shares one library:
both users can stream and upload everything; playlists and liked songs are **per user**. Each track records `uploadedBy`.

## Artists
There is no separate artist table the client must manage: an artist profile is every track credited to that artist.
- Canonical key (client and server use the same rule): Unicode-fold, strip accents, lowercase, drop a leading "the",
  remove everything that is not a letter/digit. `Juice WRLD`, `juice wrld`, `JuiceWRLD` → one profile.
- Upload: if `artist` is empty the server reads it from the file tags (ID3/Vorbis/MP4), then from `Artist - Title.ext`.
  If the key matches an existing artist the server stores the *existing* spelling.
- Featured artists: `artists[]` = tag artists, split only on `;`, `/`, `feat.`, `ft.`, `featuring`, `with` — never on `,` or `&`
  (so "Tyler, The Creator" and "Earth, Wind & Fire" stay whole), plus any `(feat. X)` in the title. `artist` is the first entry.
  The track appears on every credited artist's profile.

## Tags
The app reads ID3 / Vorbis / MP4 tags in the browser before upload (title, artist(s), album, release date, genre, track/disc no.,
cover art) and sends them as overrides (`title,artist,artists(JSON),producers(JSON),album,year,date,genre,trackNo,discNo`). The server must
parse the same tags itself (authoritative; fills anything missing, extracts embedded cover art, reads real duration) and expose
`date`, `genre`, `discNo` on tracks.

## Messy tags (downloaded rips etc.)
`app/src/clean.ts` is a pure function the server will reuse. It handles: artist tag that is really a producer credit
(`Prod.MaxChris, Stark`), `Artist - Title` stuffed into the title, `(Prod. X x Y)` / trailing `Prod. X` in title or filename,
`(Official Audio)`-style noise, `(feat. X)`, and always-producer names (HeyMax/Max Chris, Reaper, Pompi – also as a channel name at the end: `Song - Reaper`; list in `KNOWN_PRODUCERS`). Example: tags `title="Juice WRLD - Drugs And Love"`, `artist="Prod.MaxChris, Stark"`
→ title `Drugs And Love`, artist `Juice WRLD`, producers `Max Chris, Stark`.

## Playlist transitions and artist pictures
- `GET /api/playlists` items carry `transition` (`null` or `{style:"fade", secs:1-15}`); `PUT /api/playlists/:id` accepts the same field.
- `GET /api/artist-images` lists `{key, rev}`; `GET /api/artists/image?key=…` serves one; `PUT` (raw image body) sets it; `DELETE` removes it.

## Audiobooks (audiobooks)
- `PATCH /api/tracks` / `PATCH /api/tracks/:id` accept `audiobook: true|false` (database flag, not a file tag). Tracks then carry `audiobook: true`.
- `GET /api/positions` → `{ trackId: { pos, at } }` for the signed-in user (where they stopped, seconds).
- `PUT /api/positions` `{ trackId, pos }` saves the spot; under 5 s or within the last 10 s of the track it deletes the bookmark.

## Automatic lyrics
- `GET /api/lyrics/auto` → `{ enabled, waiting, working }` (background queue state).
- `POST /api/tracks/:id/lyrics/recognize` → 202 queues recognition; 409 if the song has lyrics that are not `auto`, 400 for a Audiobook, 503 if the server has no engine. Lyrics from it have `source: "auto"`.

| POST | `/api/tracks/:id/lyrics/align` | fit saved plain lyrics to the audio (background job) → `202`; `400` no text/too long, `409` already timed, `503` off |
| GET | `/api/tracks/:id/lyrics/align` | `{state: idle\|working\|failed, message}` |

