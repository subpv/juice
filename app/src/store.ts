import { MediaSession } from '@jofr/capacitor-media-session';
import { buzz } from './gestures';
import { computed, effect, signal } from '@preact/signals';
import {
  AuthError, HttpBackend, loadSession, saveSession,
  type Backend, type Session,
} from './api';
import type { Playlist, Repeat, Track, UploadMeta, View } from './types';

export const session = signal<Session | null>(loadSession());
export const tracks = signal<Track[]>([]);
export const playlists = signal<Playlist[]>([]);
export const loading = signal(false);
export const error = signal('');
export const view = signal<View>({ name: 'songs' });
export const query = signal('');
export const toast = signal('');

let backend: Backend | null = null;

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
  backend = null;
}

export async function refresh() {
  const s = session.value;
  if (!s) return;
  backend = new HttpBackend(s, logout);
  loading.value = true;
  error.value = '';
  try {
    const [t, p] = await Promise.all([backend.listTracks(), backend.listPlaylists()]);
    tracks.value = t;
    player.restore(new Map(t.map((x) => [x.id, x])));
    playlists.value = p.some((x) => x.id === 'liked') ? p : [{ id: 'liked', name: 'Liked Songs', trackIds: [] }, ...p];
  } catch (e) {
    if (!(e instanceof AuthError)) error.value = (e as Error).message || 'Could not load library';
  } finally {
    loading.value = false;
  }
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
  view.value = { name: 'songs' };
  refresh();
}

// ---- playlists ------------------------------------------------------------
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

// ---- player ---------------------------------------------------------------
class Player {
  audio = new Audio();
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
  private pre = new Audio();
  private preFor = '';
  private original: Track[] = [];
  /** false only when the user (or a media key) paused on purpose */
  private wantPlay = false;

  constructor() {
    const a = this.audio;
    a.preload = 'auto';
    a.volume = this.volume.value;
    a.addEventListener('timeupdate', () => {
      this.position.value = a.currentTime;
      // warm up the next song once this one is well under way, so skipping/auto-advance has no gap
      if (a.duration > 0 && a.currentTime / a.duration > 0.4) {
        const n = this.queue.value[this.index.value + 1];
        if (n && this.preFor !== n.id) { this.preFor = n.id; this.pre.preload = 'auto'; this.pre.src = n.url; }
      }
    });
    a.addEventListener('waiting', () => (this.buffering.value = true));
    for (const ev of ['playing', 'canplay', 'pause', 'error', 'emptied']) a.addEventListener(ev, () => (this.buffering.value = false));
    a.addEventListener('durationchange', () => (this.duration.value = isFinite(a.duration) ? a.duration : 0));
    a.addEventListener('play', () => { this.playing.value = true; this.wantPlay = true; });
    a.addEventListener('pause', () => {
      this.playing.value = false;
      // Android sometimes pauses the web view when the app is in the background: keep going.
      if (this.wantPlay && document.hidden && !a.ended) setTimeout(() => this.wantPlay && a.paused && a.play().catch(() => {}), 150);
    });
    a.addEventListener('ended', () => { if (this.sleepAt.value === 'song') { this.sleepAt.value = null; this.userPause(); return; } this.next(true); });
    a.addEventListener('error', () => {
      showToast('Cannot play this file');
      this.next(true);
    });
    effect(() => {
      a.volume = this.volume.value;
      localStorage.setItem('juice.volume', String(this.volume.value));
    });
    effect(() => this.syncMediaSession());
    this.bindMediaKeys();
    // remember what was playing so the app comes back where you left off
    let lastSave = 0;
    a.addEventListener('timeupdate', () => { if (Date.now() - lastSave > 5000) { lastSave = Date.now(); this.persist(); } });
    a.addEventListener('pause', () => this.persist());
    effect(() => { this.queue.value; this.index.value; this.persist(); });
    document.addEventListener('visibilitychange', () => document.hidden && this.persist());
  }
  private persist() {
    const q = this.queue.value;
    if (!q.length || this.index.value < 0) return;
    localStorage.setItem('juice.last', JSON.stringify({ ids: q.map((t) => t.id), i: this.index.value, pos: this.audio.currentTime || 0 }));
  }
  /** Put the previous queue back (paused) once the library is loaded. */
  restore(byId: Map<string, Track>) {
    if (this.queue.value.length) return;
    try {
      const s = JSON.parse(localStorage.getItem('juice.last') || 'null');
      if (!s?.ids) return;
      const q = (s.ids as string[]).map((id) => byId.get(id)).filter(Boolean) as Track[];
      const cur = byId.get(s.ids[s.i]);
      if (!q.length || !cur) return;
      this.original = q; this.queue.value = q; this.index.value = q.indexOf(cur);
      this.audio.preload = 'metadata'; this.audio.src = cur.url;
      const pos = Number(s.pos) || 0;
      this.audio.addEventListener('loadedmetadata', () => { if (pos > 0 && pos < this.audio.duration) { this.audio.currentTime = pos; this.position.value = pos; } }, { once: true });
    } catch { /* ignore corrupt state */ }
  }

  playList(list: Track[], start = 0) {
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
  private load(i: number) {
    const t = this.queue.value[i];
    if (!t) return;
    this.index.value = i;
    this.position.value = 0;
    this.audio.src = t.url;
    this.audio.play().catch(() => {});
  }
  /** Sleep timer: minutes from now, 'song' = after the current song, null = off. */
  sleepAt = signal<number | 'song' | null>(null);
  private sleepTimer = 0;
  setSleep(v: number | 'song' | null) {
    clearTimeout(this.sleepTimer);
    this.sleepAt.value = v === null ? null : v === 'song' ? 'song' : Date.now() + v * 60000;
    if (typeof v === 'number') this.sleepTimer = window.setTimeout(() => { this.sleepAt.value = null; this.userPause(); }, v * 60000);
  }
  userPause() { this.wantPlay = false; this.audio.pause(); }
  toggle() {
    if (!this.current.value) return;
    if (this.audio.paused) this.audio.play().catch(() => {}); else this.userPause();
  }
  next(auto = false) {
    const q = this.queue.value;
    if (!q.length) return;
    if (auto && this.repeat.value === 'one') {
      this.audio.currentTime = 0;
      return void this.audio.play();
    }
    const n = this.index.value + 1;
    if (n < q.length) this.load(n);
    else if (this.repeat.value === 'all') this.load(0);
    else {
      this.userPause();
      this.audio.currentTime = 0;
    }
  }
  prev() {
    if (this.audio.currentTime > 3) this.audio.currentTime = 0;
    else if (this.index.value > 0) this.load(this.index.value - 1);
    else this.audio.currentTime = 0;
  }
  seek(s: number) {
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
  // ---- queue editing -----------------------------------------------------
  private setQueue(q: Track[], index: number) {
    this.queue.value = q;
    this.index.value = index;
    if (!this.shuffle.value) this.original = q;
  }
  /** Jump to an item that is already in the queue. */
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

  /** Lock-screen / notification controls. On Android this talks to the native plugin, which also starts the
   *  foreground service that keeps music playing in the background; on desktop it falls back to the browser API. */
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
    this.audio.addEventListener('durationchange', () => this.pushPosition());
    this.audio.addEventListener('seeked', () => this.pushPosition());
  }
}
export const player = new Player();
