import { MediaSession } from '@jofr/capacitor-media-session';
import { buzz } from './gestures';
import { computed, effect, signal } from '@preact/signals';
import {
  AuthError, HttpBackend, loadSession, saveSession,
  type Backend, type Session,
} from './api';
import { isDownloaded, localCovers, localUrl, online } from './offline';
import type { Playlist, Repeat, Track, Transition, UploadMeta, View } from './types';

export const session = signal<Session | null>(loadSession());
export const tracks = signal<Track[]>([]);
export const playlists = signal<Playlist[]>([]);
export const loading = signal(false);
export const error = signal('');
export const view = signal<View>({ name: 'home' });
export const query = signal('');
export const toast = signal('');

let backend: Backend | null = null;
export const account = () => { if (!(backend instanceof HttpBackend)) throw new Error('Not signed in'); return backend; };

export const artistImages = signal<Record<string, number>>({});
export const artistImg = (key: string) => (key in artistImages.value && session.value ? account().artistImageUrl(key, artistImages.value[key]) : undefined);
export const trackById = computed(() => new Map(tracks.value.map((t) => [t.id, t])));
export const liked = computed(() => new Set(playlists.value.find((p) => p.id === 'liked')?.trackIds ?? []));

export function showToast(msg: string) {
  toast.value = msg;
  setTimeout(() => toast.value === msg && (toast.value = ''), 2200);
}

export function logout() {
  const s = session.value;
  if (s?.mode === 'server') fetch(`${s.serverUrl}/api/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${s.token}` } }).catch(() => {});
  player.stop();
  saveSession(null);
  session.value = null;
  tracks.value = [];
  playlists.value = [];
  localStorage.removeItem('juice.last');
  localStorage.removeItem('juice.lib');
  home.value = null;
  positions.value = {};
  artistImages.value = {};
  backend = null;
}

export async function refresh() {
  const s = session.value;
  if (!s) return;
  backend = new HttpBackend(s, logout);
  if (!tracks.value.length) { // show the last known library at once; the fresh one replaces it a moment later
    try {
      const c = JSON.parse(localStorage.getItem('juice.lib') ?? 'null');
      if (c?.user === s.user && Array.isArray(c.tracks)) { tracks.value = c.tracks; playlists.value = c.playlists ?? []; player.restore(new Map(c.tracks.map((x: Track) => [x.id, x]))); offlineCovers(); }
    } catch { /* ignore */ }
  }
  loading.value = true;
  error.value = '';
  try {
    loadHome();
    loadPositions();
    if (backend instanceof HttpBackend) backend.listArtistImages().then((m) => (artistImages.value = m)).catch(() => {});
    const [t, p] = await Promise.all([backend.listTracks(), backend.listPlaylists()]);
    tracks.value = t;
    player.restore(new Map(t.map((x) => [x.id, x])));
    playlists.value = p.some((x) => x.id === 'liked') ? p : [{ id: 'liked', name: 'Liked Songs', trackIds: [] }, ...p];
    try { localStorage.setItem('juice.lib', JSON.stringify({ user: s.user, tracks: t, playlists: playlists.value })); } catch { /* too big: skip cache */ }
    offlineCovers();
  } catch (e) {
    if (!(e instanceof AuthError)) error.value = (e as Error).message || 'Could not load library';
  } finally {
    loading.value = false;
  }
}

async function offlineCovers() {
  if (online.value) return;
  const m = await localCovers(tracks.value.map((t) => t.id));
  if (m.size) tracks.value = tracks.value.map((t) => (m.has(t.id) ? { ...t, cover: m.get(t.id) } : t));
}
addEventListener('offline', () => offlineCovers());
addEventListener('online', () => refresh());

interface HomeData { recent: string[]; top: string[]; plays: number }
export const home = signal<HomeData | null>(null);
async function loadHome() {
  const s = session.value;
  if (!s) return;
  try {
    const r = await fetch(`${s.serverUrl}/api/home`, { headers: { Authorization: `Bearer ${s.token}` } });
    if (r.ok) home.value = await r.json();
  } catch { /* offline: keep what we have */ }
}
/** Where the user stopped in each Audiobook track (seconds), newest first. */
export const positions = signal<Record<string, { pos: number; at: number }>>({});
async function loadPositions() {
  const s = session.value;
  if (!s) return;
  try {
    const r = await fetch(`${s.serverUrl}/api/positions`, { headers: { Authorization: `Bearer ${s.token}` } });
    if (r.ok) positions.value = await r.json();
  } catch { /* offline: keep what we have */ }
}
export function savePosition(t: Track, pos: number) {
  const s = session.value;
  if (!s || !t.audiobook || !isFinite(pos)) return;
  const done = pos < 5 || pos > t.duration - 10; // barely started or finished: no bookmark
  const m = { ...positions.value };
  if (done) delete m[t.id]; else m[t.id] = { pos, at: Date.now() };
  positions.value = m;
  fetch(`${s.serverUrl}/api/positions`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` }, body: JSON.stringify({ trackId: t.id, pos }), keepalive: true }).catch(() => {});
}
function reportPlay(trackId: string) {
  const s = session.value;
  if (!s) return;
  fetch(`${s.serverUrl}/api/plays`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` }, body: JSON.stringify({ trackId }), keepalive: true })
    .then(() => { if (home.value) home.value = { ...home.value, recent: [trackId, ...home.value.recent.filter((x) => x !== trackId)], plays: home.value.plays + 1 }; })
    .catch(() => {});
}

export function replaceTracks(updated: Track[]) {
  const m = new Map(updated.map((t) => [t.id, t]));
  tracks.value = tracks.value.map((t) => m.get(t.id) ?? t);
  player.swap(m);
}

export async function uploadTrack(file: File, meta: UploadMeta, onProgress: (f: number) => void) {
  if (!backend) throw new Error('Not signed in');
  const t = await backend.upload(file, meta, onProgress);
  tracks.value = [...tracks.value.filter((x) => x.id !== t.id), t];
  return t;
}

export function startSession(s: Session) {
  saveSession(s);
  session.value = s;
  view.value = { name: 'home' };
  refresh();
}

async function persist(p: Playlist) {
  try {
    await backend?.savePlaylist(p);
  } catch (e) {
    showToast('Could not save playlist: ' + (e as Error).message);
  }
}
function upsert(p: Playlist) {
  const all = playlists.value;
  playlists.value = all.some((x) => x.id === p.id) ? all.map((x) => (x.id === p.id ? p : x)) : [...all, p];
  return persist(p);
}
export function movePlaylistTrack(id: string, from: number, to: number) {
  const p = playlists.value.find((x) => x.id === id);
  if (!p || from === to || from < 0 || to < 0 || from >= p.trackIds.length || to >= p.trackIds.length) return;
  const ids = [...p.trackIds];
  const [m] = ids.splice(from, 1);
  ids.splice(to, 0, m);
  upsert({ ...p, trackIds: ids });
}
export function setPlaylistTransition(id: string, transition: Transition | undefined) {
  const p = playlists.value.find((x) => x.id === id);
  if (p) upsert({ ...p, transition });
}
export function createPlaylist(name: string, trackIds: string[] = []) {
  const p = { id: crypto.randomUUID(), name: name.trim() || 'New playlist', trackIds };
  upsert(p);
  return p;
}
export function renamePlaylist(id: string, name: string) {
  const p = playlists.value.find((x) => x.id === id);
  if (p && name.trim()) upsert({ ...p, name: name.trim() });
}
export function deletePlaylist(id: string) {
  playlists.value = playlists.value.filter((p) => p.id !== id);
  backend?.deletePlaylist(id).catch(() => showToast('Delete failed'));
}
export function addToPlaylist(id: string, trackId: string) {
  const p = playlists.value.find((x) => x.id === id);
  if (!p || p.trackIds.includes(trackId)) return showToast('Already in playlist');
  upsert({ ...p, trackIds: [...p.trackIds, trackId] });
  showToast(`Added to ${p.name}`);
}
export function removeFromPlaylist(id: string, trackId: string) {
  const p = playlists.value.find((x) => x.id === id);
  if (p) upsert({ ...p, trackIds: p.trackIds.filter((t) => t !== trackId) });
}
export function toggleLike(trackId: string) {
  buzz(12);
  const p = playlists.value.find((x) => x.id === 'liked') ?? { id: 'liked', name: 'Liked Songs', trackIds: [] };
  upsert({
    ...p,
    trackIds: p.trackIds.includes(trackId) ? p.trackIds.filter((t) => t !== trackId) : [...p.trackIds, trackId],
  });
}

const TARGET_LUFS = -16;
export async function deleteTrack(id: string) {
  const s = session.value;
  if (!s) return false;
  const r = await fetch(`${s.serverUrl}/api/tracks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${s.token}` } });
  return r.ok;
}
export const crossfadeSecs = signal(Number(localStorage.getItem('juice.crossfade') ?? 0)); // 0 = off
effect(() => localStorage.setItem('juice.crossfade', String(crossfadeSecs.value)));

/** What a Chromecast bridge offers the player. */
export interface Remote {
  load(t: Track, position: number, autoplay: boolean): void;
  play(): void; pause(): void; seek(s: number): void;
}
export interface RemoteStatus { state: 'playing' | 'paused' | 'buffering' | 'idle'; finished: boolean; position: number; duration: number }

class Player {
  audio = new Audio();
  normalize = signal(localStorage.getItem('juice.normalize') !== '0');
  queue = signal<Track[]>([]);
  index = signal(-1);
  playing = signal(false);
  position = signal(0);
  duration = signal(0);
  shuffle = signal(false);
  repeat = signal<Repeat>('off');
  volume = signal(Number(localStorage.getItem('juice.volume') ?? 0.9));
  current = computed(() => this.queue.value[this.index.value] ?? null);
  buffering = signal(false);
  /** Set while a Chromecast (or similar) plays the music: the phone only controls it. */
  remote: Remote | null = null;
  remoteOn = signal(false);
  private remoteLoaded = '';
  private remoteSeen = false; // the Chromecast has really started the loaded song (so a stale "finished" is ignored)
  private startAt = 0;
  private pre = new Audio();
  private preFor = '';
  private original: Track[] = [];
  private lastT = 0;
  private listened = 0;
  private counted = '';

  constructor() {
    this.audio.preload = 'auto';
    this.bind(this.audio);
    effect(() => {
      this.volume.value; this.normalize.value; this.current.value;
      if (!this.fading && !this.ramping) this.audio.volume = this.level(this.current.value);
    });
    effect(() => { localStorage.setItem('juice.volume', String(this.volume.value)); localStorage.setItem('juice.normalize', this.normalize.value ? '1' : '0'); });
    effect(() => this.syncMediaSession());
    this.bindMediaKeys();
    effect(() => { this.queue.value; this.index.value; this.persist(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) return; this.persist(); const c = this.current.value; if (c?.audiobook && !this.audio.paused) savePosition(c, this.audio.currentTime); });
  }

  /** Output level of a track: your volume, lowered for loud masters (loudness normalisation). The element can only be turned down, never up. */
  private level(t: Track | null | undefined) {
    let g = 1;
    if (this.normalize.value && t?.lufs != null && isFinite(t.lufs)) g = Math.min(1, 10 ** ((TARGET_LUFS - t.lufs) / 20));
    return Math.max(0, Math.min(1, this.volume.value * g));
  }

  /** Hook all events of one <audio> element. Handlers ignore it once it is no longer the active element (crossfade). */
  private bind(a: HTMLAudioElement) {
    const live = () => a === this.audio;
    let lastSave = 0, lastBookmark = 0;
    a.addEventListener('timeupdate', () => {
      if (!live()) return;
      // count a play once ~30 s (or most of a short track) were actually listened to – seeking doesn't count
      const dt = a.currentTime - this.lastT;
      this.lastT = a.currentTime;
      const cur = this.current.value;
      if (cur && this.counted !== cur.id && dt > 0 && dt < 1.5 && !a.paused) {
        this.listened += dt;
        if (this.listened >= Math.min(30, (a.duration || 60) * 0.6)) { this.counted = cur.id; reportPlay(cur.id); }
      }
      this.position.value = a.currentTime;
      // warm up the next song once this one is well under way, so skipping/auto-advance has no gap
      if (a.duration > 0 && a.currentTime / a.duration > 0.4) {
        const n = this.queue.value[this.index.value + 1];
        if (n && this.preFor !== n.id && !isDownloaded(n.id)) { this.preFor = n.id; this.pre.preload = 'auto'; this.pre.src = n.url; }
      }
      this.maybeCrossfade(a);
      if (Date.now() - lastSave > 5000) { lastSave = Date.now(); this.persist(); }
      if (cur?.audiobook && !a.paused && Date.now() - lastBookmark > 10000) { lastBookmark = Date.now(); savePosition(cur, a.currentTime); }
    });
    a.addEventListener('waiting', () => live() && (this.buffering.value = true));
    for (const ev of ['playing', 'canplay', 'pause', 'error', 'emptied']) a.addEventListener(ev, () => live() && (this.buffering.value = false));
    a.addEventListener('durationchange', () => { if (!live()) return; this.duration.value = isFinite(a.duration) ? a.duration : 0; this.pushPosition(); });
    a.addEventListener('seeked', () => live() && this.pushPosition());
    a.addEventListener('play', () => live() && (this.playing.value = true));
    // A pause is always respected (you, a headset, or another app such as YouTube taking over the sound).
    a.addEventListener('pause', () => { if (!live()) return; this.playing.value = false; this.persist(); const c = this.current.value; if (c?.audiobook && !a.ended) savePosition(c, a.currentTime); });
    a.addEventListener('ended', () => { if (!live()) return; const c = this.current.value; if (c?.audiobook) savePosition(c, c.duration); this.next(true); });
    a.addEventListener('error', () => {
      if (!live()) return;
      showToast('Cannot play this file');
      this.next(true);
    });
  }

  private fading = false;
  private transition(): Transition | null {
    const pl = this.source ? playlists.value.find((p) => p.id === this.source) : null;
    // 'echo' and 'filter' were removed (they could cut the sound); playlists that still have them get a plain smooth blend
    if (pl?.transition) return pl.transition.style === 'fade' ? pl.transition : { ...pl.transition, style: 'fade' };
    return crossfadeSecs.value ? { style: 'fade', secs: crossfadeSecs.value } : null;
  }
  private maybeCrossfade(a: HTMLAudioElement) {
    if (this.fading || a.paused || this.repeat.value === 'one' || !isFinite(a.duration) || this.current.value?.audiobook) return;
    const tr = this.transition();
    if (!tr) return;
    const x = tr.secs;
    if (a.duration < x * 3 || a.duration - a.currentTime > x) return;
    const q = this.queue.value;
    let n = this.index.value + 1;
    if (n >= q.length) { if (this.repeat.value === 'all') n = 0; else return; }
    const next = q[n];
    if (!next || (!online.value && !isDownloaded(next.id))) return;
    this.fading = true;
    const out = this.audio;
    const inc = new Audio();
    inc.preload = 'auto';
    inc.volume = 0;
    const go = (src: string) => {
      inc.src = src;
      inc.play().then(() => {
        const curT = this.current.value;
        this.audio = inc; this.bind(inc); this.duration.value = isFinite(inc.duration) ? inc.duration : 0;
        this.index.value = n; this.position.value = 0; this.listened = 0; this.lastT = 0; this.counted = '';
        this.loadTok++;
        const nextT = this.current.value;
        const secs = Math.max(1, x);
        const t0 = performance.now(), ms = secs * 1000;
        const step = () => {
          const k = Math.min(1, (performance.now() - t0) / ms);
          inc.volume = this.level(nextT) * Math.sin(k * Math.PI / 2);
          out.volume = this.level(curT) * Math.cos(k * Math.PI / 2);
          if (k < 1) return void setTimeout(step, 50);
          out.pause();
          out.removeAttribute('src'); out.load();
          this.fading = false;
          inc.volume = this.level(this.current.value);
        };
        step();
      }).catch(() => { this.fading = false; });
    };
    if (isDownloaded(next.id)) localUrl(next.id).then((u) => go(u ?? next.url)); else go(next.url);
  }
  private persist() {
    const q = this.queue.value;
    if (!q.length || this.index.value < 0) return;
    localStorage.setItem('juice.last', JSON.stringify({ ids: q.map((t) => t.id), i: this.index.value, pos: (this.remote ? this.position.value : this.audio.currentTime) || 0 }));
  }
  restore(byId: Map<string, Track>) {
    if (this.queue.value.length) return;
    try {
      const s = JSON.parse(localStorage.getItem('juice.last') || 'null');
      if (!s?.ids) return;
      const q = (s.ids as string[]).map((id) => byId.get(id)).filter(Boolean) as Track[];
      const cur = byId.get(s.ids[s.i]);
      if (!q.length || !cur) return;
      this.original = q; this.queue.value = q; this.index.value = q.indexOf(cur);
      this.audio.preload = 'metadata';
      if (isDownloaded(cur.id)) localUrl(cur.id).then((u) => { if (!this.audio.src) this.audio.src = u ?? cur.url; }); else this.audio.src = cur.url;
      const pos = Number(s.pos) || 0;
      this.audio.addEventListener('loadedmetadata', () => { if (pos > 0 && pos < this.audio.duration) { this.audio.currentTime = pos; this.position.value = pos; } }, { once: true });
    } catch { /* ignore corrupt state */ }
  }

  source: string | null = null;
  playList(list: Track[], start = 0, source: string | null = null) {
    this.source = source;
    this.original = list;
    const q = this.shuffle.value ? this.shuffled(list, list[start]) : list;
    this.queue.value = q;
    this.load(this.shuffle.value ? 0 : start);
  }
  private shuffled(list: Track[], first?: Track) {
    const rest = list.filter((t) => t !== first);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    return first ? [first, ...rest] : rest;
  }
  private load(i: number): void {
    const t = this.queue.value[i];
    if (!t) return;
    const prev = this.current.value;
    if (prev?.audiobook && prev.id !== t.id && this.audio.src) savePosition(prev, this.audio.currentTime);
    this.index.value = i;
    this.position.value = 0;
    this.listened = 0; this.lastT = 0; this.counted = '';
    const tok = ++this.loadTok;
    if (this.remote) { // casting: hand the song to the Chromecast instead of playing it here
      const bm = t.audiobook ? positions.value[t.id] : undefined;
      this.remoteLoaded = t.id; this.remoteSeen = false;
      this.remote.load(t, bm ? Math.max(0, bm.pos - 3) : 0, true);
      return;
    }
    const go = () => {
      if (tok !== this.loadTok) return;
      if (isDownloaded(t.id)) {
        localUrl(t.id).then((u) => { if (tok === this.loadTok) this.startPlaying(u ?? t.url, t, tok); });
        return;
      }
      if (!online.value) {
        // offline and this song isn't downloaded: hop to the next one that is, otherwise say so
        const n = this.queue.value.findIndex((x, k) => k > i && isDownloaded(x.id));
        if (n > i) return this.load(n);
        showToast('Not downloaded – connect to play this');
        this.ramping = false;
        this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load();
        return;
      }
      this.startPlaying(t.url, t, tok);
    };
    // Cutting a playing song dead (or starting one mid-wave) makes a click: fade the old one out quickly, fade the new one in.
    const a = this.audio;
    if (!a.paused && a.src && !this.fading && a.volume > 0.02) {
      this.ramping = true;
      const v0 = a.volume, t0 = performance.now();
      const step = () => {
        if (tok !== this.loadTok) return;
        const k = Math.min(1, (performance.now() - t0) / 70);
        a.volume = v0 * (1 - k);
        if (k < 1) setTimeout(step, 10); else go();
      };
      step();
    } else go();
  }
  /** Silent start, then a ~120 ms fade-in once sound really flows (so slow loading can't bring the click back). */
  private ramping = false;
  private startPlaying(src: string, t: Track, tok: number) {
    const a = this.audio;
    this.ramping = true;
    a.volume = 0;
    a.src = src;
    const restore = () => { if (tok === this.loadTok) { this.ramping = false; if (!this.fading) a.volume = this.level(this.current.value); } };
    a.addEventListener('playing', () => {
      if (tok !== this.loadTok || a !== this.audio) return;
      const to = this.level(t), t0 = performance.now();
      const step = () => {
        if (tok !== this.loadTok || a !== this.audio || this.fading) return;
        const k = Math.min(1, (performance.now() - t0) / 120);
        a.volume = to * k;
        if (k < 1) setTimeout(step, 12); else restore();
      };
      step();
    }, { once: true });
    setTimeout(restore, 8000); // safety: never stay silent
    const bm = t.audiobook ? positions.value[t.id] : undefined;
    const at = this.startAt; this.startAt = 0;
    if (at > 0) a.addEventListener('loadedmetadata', () => { if (tok === this.loadTok && a === this.audio) a.currentTime = at; }, { once: true });
    else if (bm) a.addEventListener('loadedmetadata', () => { if (tok === this.loadTok && a === this.audio) a.currentTime = Math.max(0, bm.pos - 3); }, { once: true }); // a few seconds back to pick the thread up again
    a.play().catch(() => {});
  }
  private loadTok = 0;
  /** A Chromecast was connected: move what is playing over to it. */
  attachRemote(r: Remote) {
    const t = this.current.value;
    const pos = this.audio.currentTime || this.position.value;
    const was = !this.audio.paused;
    this.loadTok++;
    this.audio.pause();
    this.remote = r; this.remoteOn.value = true;
    this.lastT = pos;
    if (t) { this.remoteLoaded = t.id; this.remoteSeen = false; r.load(t, pos, was); this.position.value = pos; }
  }
  /** The Chromecast went away: carry on on the phone from where it was. */
  async detachRemote(pos: number, wasPlaying: boolean) {
    this.remote = null; this.remoteOn.value = false; this.remoteLoaded = '';
    const t = this.current.value;
    if (!t) return;
    const a = this.audio, tok = ++this.loadTok;
    const src = isDownloaded(t.id) ? (await localUrl(t.id)) ?? t.url : t.url;
    if (tok !== this.loadTok) return;
    if (wasPlaying) { this.startAt = pos; this.startPlaying(src, t, tok); return; }
    a.src = src;
    a.addEventListener('loadedmetadata', () => { if (tok === this.loadTok && a === this.audio) a.currentTime = pos; }, { once: true });
    this.position.value = pos; this.playing.value = false;
  }
  private lastBookmarkT = 0;
  /** Playback state reported by the Chromecast. */
  remoteStatus(s: RemoteStatus) {
    if (!this.remote) return;
    const cur = this.current.value;
    this.playing.value = s.state === 'playing' || s.state === 'buffering';
    this.buffering.value = s.state === 'buffering';
    if (s.duration > 0) this.duration.value = s.duration;
    if (s.state !== 'idle') this.remoteSeen = true;
    if (s.state === 'idle' && !s.finished) return; // between songs
    if (s.state === 'idle') { // song finished
      if (cur && this.remoteLoaded === cur.id && this.remoteSeen) { this.remoteLoaded = ''; if (cur.audiobook) savePosition(cur, cur.duration); this.next(true); }
      return;
    }
    this.position.value = s.position;
    if (!cur) return;
    if (s.state === 'playing') {
      const dt = s.position - this.lastT;
      this.lastT = s.position;
      if (this.counted !== cur.id && dt > 0 && dt < 3) {
        this.listened += dt;
        if (this.listened >= Math.min(30, (this.duration.value || 60) * 0.6)) { this.counted = cur.id; reportPlay(cur.id); }
      }
      if (cur.audiobook && Date.now() - this.lastBookmarkT > 10000) { this.lastBookmarkT = Date.now(); savePosition(cur, s.position); }
    } else this.lastT = s.position;
    if (Date.now() - this.lastBookmarkT > 5000) this.persist();
  }
  swap(m: Map<string, Track>) {
    this.queue.value = this.queue.value.map((t) => m.get(t.id) ?? t);
    this.original = this.original.map((t) => m.get(t.id) ?? t);
  }
  userPause() { if (this.remote) return void this.remote.pause(); this.audio.pause(); }
  toggle() {
    if (!this.current.value) return;
    if (this.remote) return void (this.playing.value ? this.remote.pause() : this.remote.play());
    if (this.audio.paused) this.audio.play().catch(() => {}); else this.userPause();
  }
  next(auto = false) {
    const q = this.queue.value;
    if (!q.length) return;
    if (auto && this.repeat.value === 'one') {
      if (this.remote) { this.remote.seek(0); return void this.remote.play(); }
      this.audio.currentTime = 0;
      return void this.audio.play();
    }
    const n = this.index.value + 1;
    if (n < q.length) this.load(n);
    else if (this.repeat.value === 'all') this.load(0);
    else if (this.remote) { this.remote.pause(); this.remote.seek(0); this.position.value = 0; }
    else {
      this.userPause();
      this.audio.currentTime = 0;
    }
  }
  prev() {
    if (this.remote) {
      if (this.position.value > 3 || this.index.value <= 0) this.seek(0); else this.load(this.index.value - 1);
      return;
    }
    if (this.audio.currentTime > 3) this.audio.currentTime = 0;
    else if (this.index.value > 0) this.load(this.index.value - 1);
    else this.audio.currentTime = 0;
  }
  seek(s: number) {
    if (this.remote) { this.remote.seek(s); this.position.value = s; return; }
    this.audio.currentTime = s;
    this.position.value = s;
  }
  toggleShuffle() {
    const cur = this.current.value;
    this.shuffle.value = !this.shuffle.value;
    if (!this.queue.value.length) return;
    this.queue.value = this.shuffle.value ? this.shuffled(this.original, cur ?? undefined) : this.original;
    this.index.value = cur ? Math.max(0, this.queue.value.indexOf(cur)) : -1;
  }
  cycleRepeat() {
    this.repeat.value = ({ off: 'all', all: 'one', one: 'off' } as const)[this.repeat.value];
  }
  private setQueue(q: Track[], index: number) {
    this.queue.value = q;
    this.index.value = index;
    if (!this.shuffle.value) this.original = q;
  }
  jump(i: number) {
    if (i === this.index.value) return this.toggle();
    this.load(i);
  }
  addToQueue(t: Track) {
    if (!this.queue.value.length) return this.playList([t]);
    this.setQueue([...this.queue.value, t], this.index.value);
    if (this.shuffle.value) this.original = [...this.original, t];
    showToast('Added to queue');
  }
  removeFromQueue(i: number) {
    const q = [...this.queue.value];
    if (i === this.index.value) return; // the playing song is removed by skipping
    q.splice(i, 1);
    this.setQueue(q, i < this.index.value ? this.index.value - 1 : this.index.value);
  }
  moveInQueue(from: number, to: number) {
    if (from === to || from === this.index.value) return;
    const q = [...this.queue.value];
    const cur = q[this.index.value];
    const [t] = q.splice(from, 1);
    q.splice(to, 0, t);
    this.setQueue(q, q.indexOf(cur));
  }
  clearUpcoming() {
    this.setQueue(this.queue.value.slice(0, this.index.value + 1), this.index.value);
  }
  playNext(t: Track) {
    if (!this.queue.value.length) return this.playList([t]);
    const q = [...this.queue.value];
    q.splice(this.index.value + 1, 0, t);
    this.setQueue(q, this.index.value);
    showToast('Playing next');
  }
  stop() {
    this.userPause();
    this.audio.removeAttribute('src');
    this.queue.value = [];
    this.index.value = -1;
    this.position.value = this.duration.value = 0;
  }

  private syncMediaSession() {
    const t = this.current.value;
    if (!t) return;
    MediaSession.setMetadata({
      title: t.title, artist: t.artist, album: t.album,
      artwork: t.cover ? [{ src: t.cover, sizes: '512x512', type: 'image/jpeg' }] : [],
    }).catch(() => {});
  }
  private pushPosition() {
    const a = this.audio;
    if (!isFinite(a.duration) || !a.duration) return;
    MediaSession.setPositionState({ duration: a.duration, position: Math.min(a.currentTime, a.duration), playbackRate: a.playbackRate || 1 }).catch(() => {});
  }
  private bindMediaKeys() {
    const on = (action: MediaSessionAction, f: (d: any) => void) => { MediaSession.setActionHandler({ action }, f).catch(() => {}); };
    on('play', () => this.audio.play());
    on('pause', () => this.userPause());
    on('previoustrack', () => this.prev());
    on('nexttrack', () => this.next());
    on('seekto', (d) => d?.seekTime != null && this.seek(d.seekTime));
    effect(() => {
      const state = this.current.value ? (this.playing.value ? 'playing' : 'paused') : 'none';
      MediaSession.setPlaybackState({ playbackState: state as 'playing' | 'paused' | 'none' }).catch(() => {});
      this.pushPosition();
    });
  }
}
export const player = new Player();
