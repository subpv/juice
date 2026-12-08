# Juice server API (v1 contract)

The app already speaks this; the TrueNAS server (next step) must implement it.
Base URL: `https://juice.maidev.dk`. All JSON. Auth = bearer token.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/login` | body `{password}` → `{token}`; `401` on wrong password |
| GET | `/api/tracks` | → `[{id,title,artist,album,duration,year?,trackNo?,hasCover?}]` |
| GET | `/api/tracks/:id/stream` | audio with HTTP **Range** support |
| GET | `/api/tracks/:id/cover` | image |
| GET | `/api/playlists` | → `[{id,name,trackIds}]` (`liked` = Liked Songs) |
| PUT | `/api/playlists/:id` | body `{name,trackIds}` (upsert) |
| DELETE | `/api/playlists/:id` | |
| POST | `/api/upload` | *planned*: multipart audio upload |

- JSON endpoints: `Authorization: Bearer <token>`.
- `<audio>`/`<img>` can't send headers, so `stream` and `cover` also accept `?token=<token>`.
- CORS must allow the app origins: `tauri://localhost`, `http://tauri.localhost`,
  `https://tauri.localhost`, `http://localhost`, `https://localhost`, `capacitor://localhost`
  (allow `Authorization` + `Content-Type`, methods `GET,PUT,POST,DELETE`).
- Cloudflare: tunnels handle Range requests fine; large uploads are capped at 100 MB per request on free plans
  (chunk or upload via SMB/the server UI).
