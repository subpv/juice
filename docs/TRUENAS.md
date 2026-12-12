# Running Juice on TrueNAS SCALE (Custom App)

Needs TrueNAS SCALE 24.10 "Electric Eel" or newer (Docker-based Apps).

## 1. Datasets
Storage → create two datasets (e.g. under `tank/apps/juice`):
- `music`  – your audio files (the app writes uploads here; you can also copy files in via SMB)
- `data`   – database + cover cache (small)

Permissions: the container runs as root by default, so no ACL changes are needed. If you share `music` over SMB, give your
SMB user access as usual; new files are picked up by the 15-minute scan or the "Refresh library" button.

## 2. Get the image
**Option A – Gitea registry (recommended).** Every release tag (`vX.Y.Z`) on https://git.maidev.dk/marlo/juice runs
`.gitea/workflows/store-release.yml`, which publishes `git.maidev.dk/marlo/juice:latest` (and `:X.Y.Z`).
If the package is private, add registry credentials in TrueNAS (Apps → Configuration → Docker Registry: registry `git.maidev.dk`,
your Gitea user and a token with **package: Read**) or make the package public in Gitea.

**Option B – build on the NAS.** System → Shell:
```bash
git clone https://git.maidev.dk/marlo/juice.git && cd juice
sudo docker build -t juice:latest .
```
Then use image `juice` tag `latest` below.

## 3. Create the app
Apps → Discover Apps → **Custom App**:

| Field | Value |
|---|---|
| Application name | `juice` |
| Image repository / tag | `git.maidev.dk/marlo/juice` / `latest` (or `juice` / `latest`) |
| Environment variables | `JUICE_USERS` = `yourname:your-password` (admin account(s), `name:pw;name2:pw2`) |
| | `JUICE_INVITE_CODE` = your invite code (people sign up in the app with it; leave unset to disable sign-up) |
| | `JUICE_MAX_USERS` = max accounts in total, e.g. `2` for you + one friend (default 5) |
| | `JUICE_GITEA_TOKEN` = optional: Gitea token so in-app feedback becomes issues in the repo (see below) |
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

## Sign in with Authentik (optional)
With this switched on, **passwords, sign-up and "change password" are gone**: only people Authentik lets in can use Juice (the Authentik application's policy/group decides who). Don't switch it on before it works – you'd lock yourself out (remove the three variables again and restart to get password login back).

1. In Authentik: *Applications → Create with Provider* → name `Juice`, provider type **OAuth2/OpenID**.
   - Client type: **Public** (Juice uses PKCE, no secret needed) – or Confidential and put the secret into `JUICE_OIDC_CLIENT_SECRET`.
   - Redirect URI (strict): `https://juice.maidev.dk/api/auth/oidc/callback`
   - Scopes: `openid`, `profile`, `email`. Issuer mode: *Each provider has a different issuer* (default).
   - Copy the **Client ID** and the **OpenID Configuration Issuer** (looks like `https://auth.example.com/application/o/juice/`).
2. In the TrueNAS app add the environment variables:
   - `JUICE_OIDC_ISSUER` = the issuer URL, `JUICE_OIDC_CLIENT_ID` = the client id
   - optional: `JUICE_OIDC_CLIENT_SECRET`, `JUICE_OIDC_NAME` (button text, default `Authentik`), `JUICE_PUBLIC_URL=https://juice.maidev.dk` (only if the redirect address is not detected right)
3. Restart the app. The login screen now shows only "Sign in with Authentik".

Which Juice account? The server looks at the Authentik username and e-mail: if one of them is an existing Juice name (e.g. `marlo@maidev.dk`), that account – with its playlists and history – is used. Otherwise a new account is created (as long as `JUICE_MAX_USERS` has room). The Juice server must be able to reach the Authentik address itself. Signing out of Juice does not sign you out of Authentik.

## Security notes (private use)
- Everything except the login screen needs an account: track list, streaming, covers, uploads, playlists.
- Joining needs the invite code **and** a free slot (`JUICE_MAX_USERS`). After your friend has joined, remove `JUICE_INVITE_CODE`
  from the app config to switch sign-up off completely.
- Login and invite-code guesses are rate-limited (10 tries / 10 min per address). Sign-out revokes the login token.
- Public on purpose: the website/app code and the server's version number (`/app/latest.json`). They contain no music and no secrets. The Android app comes from BrochStore (store.maidev.dk), not from the server.
- All accounts share one library and can edit/delete any song. Only give accounts to people you trust.

## Feedback → Gitea issues (so Claude can read it)
The app's "Send feedback" button stores every message on the server (`/data/juice.db`, export at `/api/feedback.md`).
To also create a Gitea issue labelled `feedback` for each one (screen, app version, platform and playing song included):
1. Gitea (https://git.maidev.dk) → your avatar → Settings → Applications → **Generate New Token**.
   Permissions: **issue → Read and Write** (nothing else needed).
2. Add `JUICE_GITEA_TOKEN: "<token>"` to the app's environment (`JUICE_GITEA_REPO` defaults to `marlo/juice`, `JUICE_GITEA_URL` to `https://git.maidev.dk`). Restart the app.
   The labels (`feedback`, `bug`, `idea`, …) are created automatically on the first message.
3. To act on feedback, tell Claude: "read the open feedback issues in marlo/juice and implement them".

## Automatic updates (Watchtower)
Add a second service next to `juice` in the Custom App YAML. It checks the registry every hour and restarts Juice when a new `:latest` image exists:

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
