import { liveCode } from './types';
import type { Lyrics, Playlist, Track, UploadMeta, Wrapped } from './types';

export interface Backend {
  listTracks(): Promise<Track[]>;
  listPlaylists(): Promise<Playlist[]>;
  savePlaylist(p: Playlist): Promise<void>;
  deletePlaylist(id: string): Promise<void>;
  upload(file: File, meta: UploadMeta, onProgress: (frac: number) => void): Promise<Track>;
}

export interface Session {
  mode: 'server';
  serverUrl: string;
  token: string;
  user?: string;
  /** Opens only music/covers/artist pictures; used in media URLs instead of the login token (servers from 0.6.26). */
  mediaKey?: string;
}

const KEY = 'juice.session';
// Served by the Juice server itself → talk to the same origin; in the desktop/Android shells or dev, use the public URL.
const here = typeof location !== 'undefined' ? location : null;
export const DEFAULT_SERVER =
  here && /^https?:$/.test(here.protocol) && !(here.hostname === 'tauri.localhost' || (here.hostname === 'localhost' && ['', '5173'].includes(here.port))) ? here.origin : ((import.meta as any).env?.VITE_JUICE_SERVER ?? 'https://juice.maidev.dk');

export function loadSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return s?.mode === 'server' && s.token ? s : null; // ignore leftovers from the removed demo mode
  } catch {
    return null;
  }
}
export function saveSession(s: Session | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s));
  else localStorage.removeItem(KEY);
}

const CHUNK_FROM = 40 * 1024 * 1024;
const CHUNK = 8 * 1024 * 1024;

export interface Device { id: string; device: string; ip: string; created: number; seen: number; current: boolean }

export class AuthError extends Error {}

const clean = (u: string) => u.trim().replace(/\/+$/, '');

export async function login(serverUrl: string, username: string, password: string): Promise<Session> {
  const base = clean(serverUrl);
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (res.status === 401) throw new AuthError('Wrong username or password');
  if (!res.ok) throw new Error(`Server answered ${res.status}`);
  const { token, user } = await res.json();
  return { mode: 'server', serverUrl: base, token, user: user?.name ?? username };
}

export interface AuthConfig { oidc: boolean; name: string }
/** Does this server use single sign-on? null = could not ask (wrong address, offline) */
export async function authConfig(serverUrl: string): Promise<AuthConfig | null> {
  try {
    const r = await fetch(`${clean(serverUrl)}/api/auth/config`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const b = await r.json();
    return { oidc: !!b.oidc, name: String(b.name || 'Single sign-on') };
  } catch { return null; }
}
export const ssoStartUrl = (serverUrl: string, app: boolean) => `${clean(serverUrl)}/api/auth/oidc/start${app ? '?app=1' : ''}`;
export async function ssoExchange(serverUrl: string, code: string): Promise<Session> {
  const base = clean(serverUrl);
  const res = await fetch(`${base}/api/auth/oidc/exchange`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Server answered ${res.status}`);
  return { mode: 'server', serverUrl: base, token: body.token, user: body.user?.name };
}

export async function register(serverUrl: string, username: string, password: string, inviteCode: string): Promise<Session> {
  const base = clean(serverUrl);
  const res = await fetch(`${base}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, inviteCode }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Server answered ${res.status}`);
  return { mode: 'server', serverUrl: base, token: body.token, user: body.user?.name ?? username };
}

interface ApiTrack extends Omit<Track, 'url' | 'cover'> {
  hasCover?: boolean;
}

export class HttpBackend implements Backend {
  constructor(private s: Session, private onUnauthorized: () => void) {}

  private async req(path: string, init: RequestInit = {}) {
    const res = await fetch(this.s.serverUrl + path, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${this.s.token}`,
      },
    });
    if (res.status === 401) {
      this.onUnauthorized();
      throw new AuthError('Session expired');
    }
    if (!res.ok) throw new Error(`${path} → ${res.status}`);
    return res;
  }

  private async acct(path: string, method: string, body?: unknown) {
    const res = await fetch(this.s.serverUrl + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${this.s.token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) { this.onUnauthorized(); throw new AuthError('Session expired'); }
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.error ?? `Server answered ${res.status}`);
    return d;
  }
  async editTracks(ids: string[], fields: Record<string, unknown>): Promise<Track[]> {
    const rows: ApiTrack[] = await this.acct('/api/tracks', 'PATCH', { ids, ...fields });
    return rows.map((t) => this.map(t));
  }
  /** `albumIds`: every song of the album as shown in the app (the server would otherwise guess by album + artist name). */
  async setCover(id: string, file: Blob, wholeAlbum: boolean, albumIds?: string[]) {
    const q = wholeAlbum ? `?album=1${albumIds?.length ? `&ids=${albumIds.join(',')}` : ''}` : '';
    const res = await fetch(`${this.s.serverUrl}/api/tracks/${id}/cover${q}`, { method: 'PUT', headers: { Authorization: `Bearer ${this.s.token}` }, body: file });
    if (res.status === 401) { this.onUnauthorized(); throw new AuthError('Session expired'); }
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Server answered ${res.status}`);
  }
  wrapped(): Promise<Wrapped> { return this.acct('/api/wrapped', 'GET'); }
  async listArtistImages(): Promise<Record<string, number>> { return this.acct('/api/artist-images', 'GET'); }
  artistImageUrl(key: string, rev: number) { return `${this.media('/api/artists/image')}&key=${encodeURIComponent(key)}&v=${rev}`; }
  async setArtistImage(key: string, file: Blob): Promise<number> {
    const res = await fetch(`${this.s.serverUrl}/api/artists/image?key=${encodeURIComponent(key)}`, { method: 'PUT', headers: { Authorization: `Bearer ${this.s.token}` }, body: file });
    if (res.status === 401) { this.onUnauthorized(); throw new AuthError('Session expired'); }
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.error ?? `Server answered ${res.status}`);
    return d.rev;
  }
  removeArtistImage(key: string) { return this.acct(`/api/artists/image?key=${encodeURIComponent(key)}`, 'DELETE'); }
  async getLyrics(id: string): Promise<Lyrics | null> {
    const res = await fetch(`${this.s.serverUrl}/api/tracks/${id}/lyrics`, { headers: { Authorization: `Bearer ${this.s.token}` } });
    return res.ok ? res.json() : null;
  }
  saveLyrics(id: string, text: string) { return this.acct(`/api/tracks/${id}/lyrics`, 'PUT', { text }); }
  lookupLyrics(id: string): Promise<Lyrics> { return this.acct(`/api/tracks/${id}/lyrics/lookup`, 'POST'); }
  recogniseLyrics(id: string): Promise<{ queued: boolean }> { return this.acct(`/api/tracks/${id}/lyrics/recognize`, 'POST'); }
  redoAutoLyrics(): Promise<{ queued: number }> { return this.acct('/api/lyrics/auto/redo', 'POST'); }
  lyricsSources(): Promise<Record<string, string>> { return this.acct('/api/lyrics/sources', 'GET'); }
  alignLyrics(id: string): Promise<{ queued: boolean }> { return this.acct(`/api/tracks/${id}/lyrics/align`, 'POST'); }
  alignStatus(id: string): Promise<{ state: 'idle' | 'working' | 'failed'; message: string | null }> { return this.acct(`/api/tracks/${id}/lyrics/align`, 'GET'); }
  autoLyricsStatus(): Promise<{ enabled: boolean; waiting: number; working: string | null }> { return this.acct('/api/lyrics/auto', 'GET'); }
  changePassword(current: string, next: string) { return this.acct('/api/auth/password', 'POST', { current, next }); }
  listDevices(): Promise<Device[]> { return this.acct('/api/auth/sessions', 'GET'); }
  signOutDevice(id: string) { return this.acct(`/api/auth/sessions/${id}`, 'DELETE'); }
  signOutOthers() { return this.acct('/api/auth/sessions', 'DELETE'); }

  get serverUrl() { return this.s.serverUrl; }

  // <audio>/<img> cannot send headers, so media URLs carry a key in the query string: a media-only key
  // when the server gives one, the login token only for older servers.
  private media(path: string) {
    return this.s.mediaKey ? `${this.s.serverUrl}${path}?k=${this.s.mediaKey}` : `${this.s.serverUrl}${path}?token=${encodeURIComponent(this.s.token)}`;
  }
  /** Ask once per sign-in for the media key (kept in the saved session). */
  async ensureMediaKey() {
    if (this.s.mediaKey) return;
    try {
      const r = await fetch(`${this.s.serverUrl}/api/auth/media`, { headers: { Authorization: `Bearer ${this.s.token}` } });
      if (!r.ok) return; // older server: keep using the token
      const { key } = await r.json();
      if (typeof key === 'string' && key) { this.s.mediaKey = key; saveSession(this.s); }
    } catch { /* offline: try again next time */ }
  }

  private map(t: ApiTrack): Track {
    return {
      ...t,
      url: this.media(`/api/tracks/${t.id}/stream`),
      cover: t.hasCover === false ? undefined : this.media(`/api/tracks/${t.id}/cover`) + (t.rev ? `&v=${t.rev}` : ''),
    };
  }
  async listTracks() {
    await this.ensureMediaKey();
    const rows: ApiTrack[] = await (await this.req('/api/tracks')).json();
    return rows.map((t) => this.map(t));
  }
  upload(file: File, meta: UploadMeta, onProgress: (f: number) => void): Promise<Track> {
    return file.size > CHUNK_FROM ? this.uploadChunked(file, meta, onProgress) : this.uploadSingle(file, meta, onProgress);
  }
  private fields(meta: UploadMeta) {
    const f: Record<string, string> = { title: meta.title, artist: meta.artist, album: meta.album };
    if (meta.artists?.length) f.artists = JSON.stringify(meta.artists);
    if (meta.producers?.length) f.producers = JSON.stringify(meta.producers);
    if (meta.live != null) f.live = liveCode(meta.live, meta.liveKind);
    for (const k of ['year', 'date', 'genre', 'trackNo', 'discNo'] as const) if (meta[k] != null) f[k] = String(meta[k]);
    return f;
  }
  /** Big files go up in small pieces (Cloudflare refuses requests over 100 MB) and resume after a dropped connection. */
  private async uploadChunked(file: File, meta: UploadMeta, onProgress: (f: number) => void): Promise<Track> {
    const base = `${this.s.serverUrl}/api/upload`;
    const call = async (url: string, init: RequestInit) => {
      const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${this.s.token}`, ...(init.headers ?? {}) } });
      if (r.status === 401) { this.onUnauthorized(); throw new AuthError('Session expired'); }
      return r;
    };
    const failMsg = async (r: Response) => {
      let d: any = {}; try { d = await r.clone().json(); } catch {}
      if (r.status === 409 && d.error === 'duplicate') return `Already in your library${d.title ? `: ${d.title}${d.artist ? ' – ' + d.artist : ''}` : ''}`;
      if (r.status === 415) return 'Not a supported audio file';
      if (r.status === 413) return 'File too large for the server';
      return `Upload failed (${r.status}${d.error ? `: ${d.error}` : ''})`;
    };
    const init = await call(`${base}/init`, { method: 'POST', body: JSON.stringify({ filename: file.name, size: file.size }) });
    if (!init.ok) throw new Error(await failMsg(init));
    const { id } = await init.json();
    let offset = 0, fails = 0;
    while (offset < file.size) {
      const end = Math.min(offset + CHUNK, file.size);
      try {
        const sent = offset;
        const r = await new Promise<{ status: number; received?: number }>((ok, bad) => {
          const x = new XMLHttpRequest();
          x.open('PUT', `${base}/${id}?offset=${sent}`);
          x.setRequestHeader('Authorization', `Bearer ${this.s.token}`);
          x.upload.onprogress = (e) => onProgress(Math.min(0.99, (sent + e.loaded) / file.size));
          x.onerror = x.ontimeout = () => bad(new Error('network'));
          x.onload = () => { let d: any = {}; try { d = JSON.parse(x.responseText); } catch {} ok({ status: x.status, received: d.received }); };
          x.send(file.slice(sent, end));
        });
        if (r.status === 401) { this.onUnauthorized(); throw new AuthError('Session expired'); }
        if (r.status === 200) { offset = end; fails = 0; continue; }
        if (r.status === 409 && typeof r.received === 'number') { offset = r.received; continue; }
        throw new Error(`chunk ${r.status}`);
      } catch (e) {
        if (e instanceof AuthError) throw e;
        if (++fails > 6) throw new Error('Connection lost while uploading');
        await new Promise((ok) => setTimeout(ok, Math.min(8000, 700 * 2 ** fails)));
        try { const q = await call(`${base}/${id}`, { method: 'GET' }); if (q.ok) offset = (await q.json()).received; } catch { /* retry */ }
      }
    }
    onProgress(1);
    const fin = await call(`${base}/${id}/finish`, { method: 'POST', body: JSON.stringify(this.fields(meta)) });
    if (!fin.ok) throw new Error(await failMsg(fin));
    return this.map(await fin.json());
  }
  private uploadSingle(file: File, meta: UploadMeta, onProgress: (f: number) => void) {
    return new Promise<Track>((resolve, reject) => {
      const fd = new FormData();
      fd.append('title', meta.title);
      fd.append('artist', meta.artist);
      fd.append('album', meta.album);
      if (meta.artists?.length) fd.append('artists', JSON.stringify(meta.artists));
      if (meta.producers?.length) fd.append('producers', JSON.stringify(meta.producers));
      if (meta.live != null) fd.append('live', liveCode(meta.live, meta.liveKind));
      for (const k of ['year', 'date', 'genre', 'trackNo', 'discNo'] as const) if (meta[k] != null) fd.append(k, String(meta[k]));
      fd.append('file', file, file.name);
      const x = new XMLHttpRequest();
      x.open('POST', `${this.s.serverUrl}/api/upload`);
      x.setRequestHeader('Authorization', `Bearer ${this.s.token}`);
      x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
      x.onerror = () => reject(new Error('Network error'));
      x.onload = () => {
        if (x.status === 401) { this.onUnauthorized(); return reject(new AuthError('Session expired')); }
        if (x.status === 413) return reject(new Error('File too large for the server/Cloudflare'));
        if (x.status === 409 && /duplicate/.test(x.responseText)) {
          let d: any = {}; try { d = JSON.parse(x.responseText); } catch {}
          return reject(new Error(`Already in your library${d.title ? `: ${d.title}${d.artist ? ' – ' + d.artist : ''}` : ''}`));
        }
        if (x.status === 415) return reject(new Error('Not a supported audio file'));
        if (x.status >= 300) { let d: any = {}; try { d = JSON.parse(x.responseText); } catch {} return reject(new Error(`Upload failed (${x.status}${d.error ? `: ${d.error}` : ''})`)); }
        try { resolve(this.map(JSON.parse(x.responseText))); } catch { reject(new Error('Bad server response')); }
      };
      x.send(fd);
    });
  }
  async listPlaylists(): Promise<Playlist[]> {
    return (await this.req('/api/playlists')).json();
  }
  async savePlaylist(p: Playlist) {
    await this.req(`/api/playlists/${encodeURIComponent(p.id)}`, {
      method: 'PUT',
      body: JSON.stringify({ name: p.name, trackIds: p.trackIds, transition: p.transition }),
    });
  }
  async deletePlaylist(id: string) {
    await this.req(`/api/playlists/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
}
