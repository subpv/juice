# Running Juice on TrueNAS SCALE (Custom App)

Needs TrueNAS SCALE 24.10 "Electric Eel" or newer (Docker-based Apps).

## 1. Datasets
Storage → create two datasets (e.g. under `tank/apps/juice`):
- `music`  – your audio files (the app writes uploads here; you can also copy files in via SMB)
- `data`   – database + cover cache (small)

Permissions: the container runs as root by default, so no ACL changes are needed. If you share `music` over SMB, give your
SMB user access as usual; new files are picked up by the 15-minute scan or the "Refresh library" button.

## 2. Get the image
**Option A – GitHub Container Registry (recommended).** Push this repo to GitHub `main`; the included workflow
(`.github/workflows/docker.yml`) publishes `ghcr.io/<your-github-user>/juice:latest`.
If the repo/package is private, add registry credentials in TrueNAS (Apps → Configuration → Docker Registry) or make the package public.

**Option B – build on the NAS.** System → Shell:
```bash
git clone https://github.com/subpv/juice.git && cd juice
sudo docker build -t juice:latest .
```
Then use image `juice` tag `latest` below.

## 3. Create the app
Apps → Discover Apps → **Custom App**:

| Field | Value |
|---|---|
| Application name | `juice` |
| Image repository / tag | `ghcr.io/<you>/juice` / `latest` (or `juice` / `latest`) |
| Environment variables | `JUICE_USERS` = `yourname:your-password` (admin account(s), `name:pw;name2:pw2`) |
| | `JUICE_INVITE_CODE` = your invite code (people sign up in the app with it; leave unset to disable sign-up) |
| | `JUICE_MAX_USERS` = max accounts in total, e.g. `2` for you + one friend (default 5) |
| | `JUICE_GITHUB_TOKEN` = optional: GitHub token so in-app feedback becomes issues in your repo (see below) |
| | `JUICE_MAX_UPLOAD_MB` = optional upload cap in MB (default: no limit) |
| Port | container `8080` → node port `30080` (any free port) |
| Storage 1 | Host Path: your `music` dataset → mount path `/music` |
| Storage 2 | Host Path: your `data` dataset → mount path `/data` |

Save. Check `http://<nas-ip>:30080` – you should see the Juice login. (App logs show `Juice listening … signup=on`.)

## 4. Cloudflare → juice.maidev.dk
Zero Trust → Networks → Tunnels → your tunnel → Public hostname:
`juice.maidev.dk` → Service `HTTP` → `<nas-ip>:30080`.
(If you run `cloudflared` as a TrueNAS app, use the NAS IP, not `localhost`.)

Notes
- Cloudflare's free plan rejects request bodies over **100 MB**. Typical MP3/FLAC files are below that; for bigger ones copy via SMB.
- Don't put Cloudflare Access in front of it – the apps can't pass that login. Juice has its own accounts.
- Streaming through the tunnel works (Range requests are supported).

## 5. Use it
- Browser: https://juice.maidev.dk
- Android / Windows / Fedora apps: enter `https://juice.maidev.dk`, then sign in or "Create account with invite code".
- Backups: snapshot the `music` and `data` datasets.

## Security notes (private use)
- Everything except the login screen needs an account: track list, streaming, covers, uploads, playlists.
- Joining needs the invite code **and** a free slot (`JUICE_MAX_USERS`). After your friend has joined, remove `JUICE_INVITE_CODE`
  from the app config to switch sign-up off completely.
- Login and invite-code guesses are rate-limited (10 tries / 10 min per address). Sign-out revokes the login token.
- Public on purpose: the website/app code and the APK (`/app/juice.apk`). They contain no music and no secrets.
- All accounts share one library and can edit/delete any song. Only give accounts to people you trust.

## Feedback → GitHub issues (so Claude can read it)
The app's "Send feedback" button stores every message on the server (`/data/juice.db`, export at `/api/feedback.md`).
To also create a GitHub issue labelled `feedback` for each one (screen, app version, platform and playing song included):
1. GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   Repository access: only `subpv/juice`. Permissions: **Issues → Read and write**.
2. Add `JUICE_GITHUB_TOKEN: "<token>"` to the app's environment (and `JUICE_GITHUB_REPO: "owner/name"` if the repo is not `subpv/juice`). Restart the app.
3. To act on feedback, tell Claude: "read the open feedback issues in subpv/juice and implement them".

## Automatic updates (Watchtower)
Add a second service next to `juice` in the Custom App YAML. It checks GHCR every hour and restarts Juice when a new `:latest` image exists:

```yaml
  watchtower:
    image: nickfedor/watchtower:latest
    restart: unless-stopped
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    environment:
      WATCHTOWER_POLL_INTERVAL: "3600"
      WATCHTOWER_CLEANUP: "true"
      WATCHTOWER_LABEL_ENABLE: "true"
```
and give the `juice` service `labels: ["com.centurylinklabs.watchtower.enable=true"]`.

## Automatic lyrics (optional)

By default the server does **not** write lyrics for songs on its own. Whisper is only used when you paste lyrics without times (they are then fitted to the song) or press a recognise button. To also write lyrics for every song without any, set `JUICE_AUTO_LYRICS=1`.
The image contains whisper.cpp. After the first start the server downloads the speech model (about 470 MB) into `/data/whisper` and then listens to songs without lyrics in the background, one at a time (a few minutes per song on a NAS CPU). Set `JUICE_TRANSCRIBE=0` to turn it off, `JUICE_WHISPER_THREADS` (default 2) to use more CPU, `JUICE_WHISPER_MODEL=base` for a smaller, faster, less accurate model.

For the best accuracy (time does not matter) set `JUICE_WHISPER_MODEL=large-v3` (about 3 GB download, 4–5 GB RAM while recognising; `large-v3-turbo` is nearly as good and several times faster). `JUICE_WHISPER_TIMEOUT_MIN` (default 240) is the longest a single song may take. After changing the model use Settings → Library tools → Lyrics recognition → "Redo all automatic lyrics".

`JUICE_WHISPER_LANG=en` fixes the language (default `auto` = guessed per song). With a fixed language the recognition is more reliable on loud music; use the two-letter code, e.g. `en` or `de`.

`JUICE_BEAT_SNAP=0` turns off pulling line starts onto the song's beat (on by default; it only acts when a steady beat is found).
