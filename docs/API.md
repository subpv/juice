# Juice server API (v1 contract)

The app already speaks this; the TrueNAS server (next step) must implement it.
Base URL: `https://juice.maidev.dk`. All JSON. Auth = bearer token.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/login` | body `{username,password}` → `{token,user:{name}}`; `401` if wrong |
| GET | `/api/tracks` | → `[{id,title,artist,artists[],album,duration,year?,trackNo?,hasCover?,uploadedBy}]` |
| GET | `/api/tracks/:id/stream` | audio with HTTP **Range** support |
| GET | `/api/tracks/:id/cover` | image |
| GET | `/api/playlists` | → `[{id,name,trackIds}]` (`liked` = Liked Songs) |
| PUT | `/api/playlists/:id` | body `{name,trackIds}` (upsert) |
| DELETE | `/api/playlists/:id` | |
| POST | `/api/upload` | multipart: `file` + optional `title`,`artist`,`album` → the created track (same shape as `/api/tracks` items). `413` too big, `415` not audio |

- JSON endpoints: `Authorization: Bearer <token>`.
- `<audio>`/`<img>` can't send headers, so `stream` and `cover` also accept `?token=<token>`.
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
- Featured artists (`feat.`, `ft.`, `&`, `;`, `,` in the artist tag) are split into `artists[]`; `artist` stays the primary,
  and the track appears on every credited artist's profile.
