import type { Playlist, Track, UploadMeta } from './types';
import { demoPlaylists, demoTracks } from './demo';

export interface Backend {
  listTracks(): Promise<Track[]>;
  listPlaylists(): Promise<Playlist[]>;
  savePlaylist(p: Playlist): Promise<void>;
  deletePlaylist(id: string): Promise<void>;
  upload(file: File, meta: UploadMeta, onProgress: (frac: number) => void): Promise<Track>;
}

export interface Session {
  mode: 'demo' | 'server';
  serverUrl: string;
  token: string;
  user?: string;
}

const KEY = 'juice.session';
// Served by the Juice server itself → talk to the same origin; in the desktop/Android shells or dev, use the public URL.
const here = typeof location !== 'undefined' ? location : null;
export const DEFAULT_SERVER =
  here && /^https?:$/.test(here.protocol) && !(here.hostname === 'tauri.localhost' || (here.hostname === 'localhost' && ['', '5173'].includes(here.port))) ? here.origin : 'https://juice.maidev.dk';

export function loadSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}
export function saveSession(s: Session | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s));
  else localStorage.removeItem(KEY);
}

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

/** Raw track as served by the API (relative paths). */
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

  // <audio>/<img> cannot send headers, so media URLs carry the token in the query string.
  private media(path: string) {
    return `${this.s.serverUrl}${path}?token=${encodeURIComponent(this.s.token)}`;
  }

  private map(t: ApiTrack): Track {
    return {
      ...t,
      url: this.media(`/api/tracks/${t.id}/stream`),
      cover: t.hasCover === false ? undefined : this.media(`/api/tracks/${t.id}/cover`),
    };
  }
  async listTracks() {
    const rows: ApiTrack[] = await (await this.req('/api/tracks')).json();
    return rows.map((t) => this.map(t));
  }
  upload(file: File, meta: UploadMeta, onProgress: (f: number) => void) {
    return new Promise<Track>((resolve, reject) => {
      const fd = new FormData();
      fd.append('title', meta.title);
      fd.append('artist', meta.artist);
      fd.append('album', meta.album);
      if (meta.artists?.length) fd.append('artists', JSON.stringify(meta.artists));
      if (meta.producers?.length) fd.append('producers', JSON.stringify(meta.producers));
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
        if (x.status === 415) return reject(new Error('Not a supported audio file'));
        if (x.status >= 300) return reject(new Error(`Upload failed (${x.status})`));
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
      body: JSON.stringify({ name: p.name, trackIds: p.trackIds }),
    });
  }
  async deletePlaylist(id: string) {
    await this.req(`/api/playlists/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }
}

/** Offline demo: generated tones, playlists kept in localStorage. */
export class DemoBackend implements Backend {
  async upload(file: File, meta: UploadMeta, onProgress: (f: number) => void) {
    const url = URL.createObjectURL(file);
    const duration = await new Promise<number>((res, rej) => {
      const a = new Audio(url);
      a.onloadedmetadata = () => res(isFinite(a.duration) ? a.duration : 0);
      a.onerror = () => rej(new Error('Not a supported audio file'));
    });
    onProgress(1);
    const t: Track = { id: crypto.randomUUID(), ...meta, artists: [meta.artist], duration, url, uploadedBy: 'you' };
    demoTracks().push(t);
    return t;
  }
  private key = 'juice.demo.playlists';
  async listTracks() {
    return [...demoTracks()];
  }
  async listPlaylists() {
    try {
      const saved = JSON.parse(localStorage.getItem(this.key) ?? 'null');
      if (saved) return saved as Playlist[];
    } catch {}
    return demoPlaylists();
  }
  private async write(all: Playlist[]) {
    localStorage.setItem(this.key, JSON.stringify(all));
  }
  async savePlaylist(p: Playlist) {
    const all = await this.listPlaylists();
    const i = all.findIndex((x) => x.id === p.id);
    if (i >= 0) all[i] = p;
    else all.push(p);
    await this.write(all);
  }
  async deletePlaylist(id: string) {
    await this.write((await this.listPlaylists()).filter((p) => p.id !== id));
  }
}
