import type { Playlist, Track } from './types';
import { demoPlaylists, demoTracks } from './demo';

export interface Backend {
  listTracks(): Promise<Track[]>;
  listPlaylists(): Promise<Playlist[]>;
  savePlaylist(p: Playlist): Promise<void>;
  deletePlaylist(id: string): Promise<void>;
}

export interface Session {
  mode: 'demo' | 'server';
  serverUrl: string;
  token: string;
}

const KEY = 'juice.session';
export const DEFAULT_SERVER = 'https://juice.maidev.dk';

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

export async function login(serverUrl: string, password: string): Promise<Session> {
  const base = clean(serverUrl);
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (res.status === 401) throw new AuthError('Wrong password');
  if (!res.ok) throw new Error(`Server answered ${res.status}`);
  const { token } = await res.json();
  return { mode: 'server', serverUrl: base, token };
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

  async listTracks() {
    const rows: ApiTrack[] = await (await this.req('/api/tracks')).json();
    return rows.map<Track>((t) => ({
      ...t,
      url: this.media(`/api/tracks/${t.id}/stream`),
      cover: t.hasCover === false ? undefined : this.media(`/api/tracks/${t.id}/cover`),
    }));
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
  private key = 'juice.demo.playlists';
  async listTracks() {
    return demoTracks();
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
