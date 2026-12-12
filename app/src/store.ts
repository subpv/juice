import { MediaSession } from '@jofr/capacitor-media-session';
import { buzz } from './gestures';
import { computed, effect, signal } from '@preact/signals';
import {
  AuthError, HttpBackend, loadSession, saveSession,
  type Backend, type Session,
} from './api';
import { isDownloaded, localUrl, online } from './offline';
import { cachedImg, keepImages, warmImages } from './imgcache';
import type { Playlist, Repeat, Track, Transition, UploadMeta, View } from './types';

export const session = signal<Session | null>(loadSession());
export const tracks = signal<Track[]>([]);
export const playlists = signal<Playlist[]>([]);
export const loading = signal(false);
export const error = signal('');
/** The server could not be reached: the app runs on the saved library (offline mode). */
export const offlineMode = signal(false);
/** No connection, or the server doesn't answer: only downloaded songs can play. */
export const offlineNow = computed(() => !online.value || offlineMode.value);
/** A song the user tapped: offline and not downloaded = say so and leave the music alone (never jump to another song). */
export function playTapped(list: Track[], i: number, source: string | null = null) {
  const t = list[i];
  if (t && offlineNow.value && !isDownloaded(t.id)) { buzz(20); showToast('Not downloaded'); return; }
  player.playList(list, i, source);
}
export const view = signal<View>({ name: 'home' });
export const query = signal('');
export const toast = signal('');

let backend: Backend | null = null;
export const account = () => { if (!(backend instanceof HttpBackend)) throw new Error('Not signed in'); return backend; };

export const artistImages = signal<Record<string, number>>({});
export const artistImg = (key: string) => (key in artistImages.value && session.value ? account().artistImageUrl(key, artistImages.value[key]) : undefined);
export const trackById = computed(() => new Map(tracks.value.map((t) => [t.id, t])));
/** How many songs each album name has. An album needs at least 2 songs: a single song with its own "album" is just a song. */
export const albumSizes = computed(() => {
  const m = new Map<string, number>();
  for (const t of tracks.value) if (!t.audiobook) m.set(t.album, (m.get(t.album) ?? 0) + 1);
  return m;
});
export const isAlbum = (name: string | undefined) => !!name && (albumSizes.value.get(name) ?? 0) > 1;
export const liked = computed(() => new Set(playlists.value.find((p) => p.id === 'liked')?.trackIds ?? []));

export function showToast(msg: string) {
  toast.value = msg;
  setTimeout(() => toast.value === msg && (toast.value = ''), 2200);
}

export function logout() {
  const s = session.value;
  endPlay(); sendPlays(); // the last listening time still goes to this account
  for (const k of Object.keys(playLog)) delete playLog[k];
  localStorage.removeItem('juice.playlog');
  if (s?.mode === 'server') fetch(`${s.serverUrl}/api/auth/logout`, { method: 'POST', headers: { Authorization: `Bearer ${s.token}` } }).catch(() => {});
  player.stop();
  saveSession(null);
  session.value = null;
  tracks.value = [];
  playlists.value = [];
  localStorage.removeItem('juice.last');
  localStorage.removeItem('juice.lib');
  localStorage.removeItem('juice.artimg');
  localStorage.removeItem('juice.home');
  localStorage.removeItem('juice.pos');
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
      if (c?.user === s.user && Array.isArray(c.tracks)) { tracks.value = c.tracks; playlists.value = c.playlists ?? []; player.restore(new Map(c.tracks.map((x: Track) => [x.id, x]))); }
      const a = JSON.parse(localStorage.getItem('juice.artimg') ?? 'null');
      if (a?.user === s.user && a.images && !Object.keys(artistImages.value).length) artistImages.value = a.images;
    } catch { /* ignore */ }
  }
  loading.value = true;
  error.value = '';
  if (!navigator.onLine) { offlineMode.value = true; warmImages(); }
  else { // a weak or dead connection can leave requests hanging for a long time: a quick check switches to offline mode at once
    const tok = ++probeTok;
    fetch(`${s.serverUrl}/api/auth/config`, { signal: AbortSignal.timeout(5000) })
      .then((r) => { if (tok === probeTok && !r.ok && r.status >= 500) throw new Error(); })
      .catch(() => { if (tok === probeTok && loading.value) { offlineMode.value = true; warmImages(); } });
  }
  try {
    loadHome();
    loadPositions();
    const art = backend instanceof HttpBackend ? backend.listArtistImages().then((m) => {
      artistImages.value = m;
      try { localStorage.setItem('juice.artimg', JSON.stringify({ user: s.user, images: m })); } catch { /* ignore */ }
    }).catch(() => {}) : Promise.resolve();
    const [t, p] = await Promise.all([backend.listTracks(), backend.listPlaylists()]);
    tracks.value = t;
    player.restore(new Map(t.map((x) => [x.id, x])));
    playlists.value = p.some((x) => x.id === 'liked') ? p : [{ id: 'liked', name: 'Liked Songs', trackIds: [] }, ...p];
    try { localStorage.setItem('juice.lib', JSON.stringify({ user: s.user, tracks: t, playlists: playlists.value })); } catch { /* too big: skip cache */ }
    offlineMode.value = false; probeTok++;
    sendPlays(); // plays heard while offline (or before the app was closed)
    art.then(() => keepImages([...Object.keys(artistImages.value).map(artistImg), ...t.map((x) => x.cover)].filter(Boolean) as string[]));
  } catch (e) {
    if (e instanceof TypeError || !navigator.onLine) { offlineMode.value = true; warmImages(); } // no connection: not an error, just offline mode
    else if (!(e instanceof AuthError)) error.value = (e as Error).message || 'Could not load library';
  } finally {
    loading.value = false;
  }
}

addEventListener('online', () => refresh());
addEventListener('offline', () => { offlineMode.value = true; warmImages(); });
let probeTok = 0;

interface HomeData { recent: string[]; top: string[]; plays: number; wrapped?: number | null }
const cached = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
export const home = signal<HomeData | null>(cached<HomeData>('juice.home'));
effect(() => { try { if (home.value) localStorage.setItem('juice.home', JSON.stringify(home.value)); } catch { /* ignore */ } });
async function loadHome() {
  const s = session.value;
  if (!s) return;
  try {
    const r = await fetch(`${s.serverUrl}/api/home`, { headers: { Authorization: `Bearer ${s.token}` } });
    if (r.ok) home.value = await r.json();
  } catch { /* offline: keep what we have */ }
}
/** Where the user stopped in each Audiobook track (seconds), newest first. */
export const positions = signal<Record<string, { pos: number; at: number }>>(cached('juice.pos') ?? {});
effect(() => { try { localStorage.setItem('juice.pos', JSON.stringify(positions.value)); } catch { /* ignore */ } });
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
// Play history with the time really listened (for Wrapped). Each play gets a key; its seconds are written to the phone
// every few seconds and sent to the server now and then, so nothing is lost when the app is closed or offline.
interface PlayRec { trackId: string; at: number; secs: number; sent?: number; fresh?: boolean }
const playLog: Record<string, PlayRec> = cached('juice.playlog') ?? {};
let playSavedAt = 0, playSentAt = 0, livePlay = '';
const savePlayLog = () => { try { localStorage.setItem('juice.playlog', JSON.stringify(playLog)); } catch { /* ignore */ } };
/** Counts as a play from now on (30 s were heard): returns its key. */
function startPlay(trackId: string, secs: number): string {
  const key = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  playLog[key] = { trackId, at: Date.now() - secs * 1000, secs, fresh: true };
  livePlay = key;
  savePlayLog(); playSavedAt = secs;
  sendPlays();
  return key;
}
/** The play is still going: keep its listened time up to date (phone every 3 s, server every minute). */
function growPlay(key: string, secs: number) {
  const p = playLog[key];
  if (!p) return;
  p.secs = secs;
  if (secs - playSavedAt >= 3) { playSavedAt = secs; savePlayLog(); }
  if (Date.now() - playSentAt > 60000) sendPlays();
}
/** The play is over (other song, stopped): send what was heard. */
function endPlay() {
  if (!livePlay) return;
  livePlay = ''; playSavedAt = 0;
  savePlayLog(); sendPlays();
}
let sending = false;
function sendPlays() {
  const s = session.value;
  if (!s || sending) return;
  const todo = Object.entries(playLog).filter(([, p]) => p.sent !== p.secs);
  if (!todo.length) { for (const [k, p] of Object.entries(playLog)) if (k !== livePlay && p.sent === p.secs) delete playLog[k]; return; }
  sending = true; playSentAt = Date.now();
  Promise.all(todo.map(async ([key, p]) => {
    const secs = Math.round(p.secs);
    const r = await fetch(`${s.serverUrl}/api/plays`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` }, body: JSON.stringify({ trackId: p.trackId, key, secs, at: p.at }), keepalive: true });
    if (r.status === 404) { delete playLog[key]; return; } // song no longer on the server
    if (!r.ok) return;
    if (p.fresh) { delete p.fresh; if (home.value) home.value = { ...home.value, recent: [p.trackId, ...home.value.recent.filter((x) => x !== p.trackId)], plays: home.value.plays + 1 }; }
    if (Math.round(p.secs) === secs) { p.sent = p.secs; if (key !== livePlay) delete playLog[key]; }
  }).map((x) => x.catch(() => {}))).finally(() => { sending = false; savePlayLog(); });
}
addEventListener('visibilitychange', () => { if (document.hidden) { savePlayLog(); sendPlays(); } });
addEventListener('pagehide', () => savePlayLog());
addEventListener('online', () => sendPlays());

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

/** How hard loud songs are turned down: "full" brings everything to -16 LUFS; the softer settings leave loud masters a bit louder than the rest. */
export type Levelling = 'gentle' | 'balanced' | 'full';
const LEVELS: Record<Levelling, { target: number; strength: number }> = { gentle: { target: -12, strength: 0.5 }, balanced: { target: -14, strength: 0.7 }, full: { target: -16, strength: 1 } };
export const levelling = signal<Levelling>((localStorage.getItem('juice.levelling') as Levelling) in LEVELS ? (localStorage.getItem('juice.levelling') as Levelling) : 'balanced');
effect(() => localStorage.setItem('juice.levelling', levelling.value));
/** "Refresh library": the server looks through the music folder for new/removed files, then the list is reloaded */
export async function rescanLibrary() {
  const s = session.value;
  if (!s) return;
  showToast('Looking for new music…');
  try {
    const r = await fetch(`${s.serverUrl}/api/rescan`, { method: 'POST', headers: { Authorization: `Bearer ${s.token}` } });
    const b = await r.json().catch(() => ({}));
    await refresh();
    showToast(!r.ok ? 'Could not refresh' : b.done ? (b.added || b.removed ? `Library updated: ${b.added} new or changed, ${b.removed} removed` : 'Library is up to date') : 'Still looking – new songs appear in a moment');
  } catch { showToast('No connection'); }
}
export async function deleteTrack(id: string) {
  const s = session.value;
  if (!s) return false;
  const r = await fetch(`${s.serverUrl}/api/tracks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${s.token}` } });
  if (r.ok) { // the file is gone: take it out of the queue too (the one playing right now is skipped)
    const q = player.queue.value;
    for (let i = q.length - 1; i >= 0; i--) if (q[i].id === id && i !== player.index.value) player.removeFromQueue(i);
    if (player.current.value?.id === id) player.next();
  }
  return r.ok;
}
export const crossfadeSecs = signal(Number(localStorage.getItem('juice.crossfade') ?? 0)); // 0 = off
effect(() => localStorage.setItem('juice.crossfade', String(crossfadeSecs.value)));

class Player {
  audio = new Audio();
  normalize = signal(localStorage.getItem('juice.normalize') !== '0');
  queue = signal<Track[]>([]);
  index = signal(-1);
  playing = signal(false);
  position = signal(0);
  duration = signal(0);
  shuffle = signal(false);
  repeat = signal<Repeat>((['off', 'all', 'one'] as const).find((x) => x === localStorage.getItem('juice.repeat')) ?? 'all'); // loop the queue unless the user turned it off
  volume = signal(Number(localStorage.getItem('juice.volume') ?? 0.9));
  current = computed(() => this.queue.value[this.index.value] ?? null);
  buffering = signal(false);
  private pre = new Audio();
  private preFor = '';
  private original: Track[] = [];
  private lastT = 0;
  private listened = 0;
  private playKey = '';
  private counted = '';

  constructor() {
    this.audio.preload = 'auto';
    this.bind(this.audio);
    effect(() => {
      this.volume.value; this.normalize.value; this.current.value; levelling.value;
      if (!this.fading && !this.ramping) this.audio.volume = this.level(this.current.value);
    });
    effect(() => localStorage.setItem('juice.repeat', this.repeat.value));
    effect(() => { localStorage.setItem('juice.volume', String(this.volume.value)); localStorage.setItem('juice.normalize', this.normalize.value ? '1' : '0'); });
    effect(() => this.syncMediaSession());
    this.bindMediaKeys();
    effect(() => { this.queue.value; this.index.value; this.persist(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (this.ramping && !this.fading) { this.ramping = false; this.audio.volume = this.level(this.current.value); } this.persist(); const c = this.current.value; if (c?.audiobook && !this.audio.paused) savePosition(c, this.audio.currentTime); });
  }

  /** Output level of a track: your volume, lowered for loud masters (loudness normalisation). The element can only be turned down, never up. */
  private level(t: Track | null | undefined) {
    let g = 1;
    if (this.normalize.value && t?.lufs != null && isFinite(t.lufs)) { const L = LEVELS[levelling.value]; g = t.lufs > L.target ? 10 ** ((L.strength * (L.target - t.lufs)) / 20) : 1; }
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
      if (cur && dt > 0 && dt < 1.5 && !a.paused && this.volume.value > 0 && !a.muted) { // volume 0 = not listening: doesn't count
        this.listened += dt;
        if (this.counted !== cur.id) {
          if (this.listened >= Math.min(30, (a.duration || 60) * 0.6)) { this.counted = cur.id; this.playKey = startPlay(cur.id, this.listened); }
        } else if (this.playKey) growPlay(this.playKey, this.listened);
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
    a.addEventListener('playing', () => { if (live()) this.fails = 0; });
    a.addEventListener('error', () => {
      if (!live()) return;
      const c = this.current.value;
      if (c && !isDownloaded(c.id)) this.streamDead = Date.now(); // the phone may say "online" without the server being reachable
      // Several songs in a row failed (e.g. no connection): stop instead of racing through the whole queue (that crashed the app)
      if (++this.fails >= 3) { this.fails = 0; this.halt('Cannot play – check your connection'); return; }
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
    // In the background (another app open, screen off) the phone slows down timers a lot, so a blend could hang half-way:
    // then the plain 'ended' → next song is used instead.
    if (document.hidden) return;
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
        this.index.value = n; this.position.value = 0; endPlay(); this.playKey = ''; this.listened = 0; this.lastT = 0; this.counted = '';
        this.loadTok++;
        const nextT = this.current.value;
        const secs = Math.max(1, x);
        const t0 = performance.now(), ms = secs * 1000;
        const step = () => {
          const k = document.hidden ? 1 : Math.min(1, (performance.now() - t0) / ms); // went to the background: finish at once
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
    localStorage.setItem('juice.last', JSON.stringify({ ids: q.map((t) => t.id), i: this.index.value, pos: this.audio.currentTime || 0 }));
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
    endPlay(); this.playKey = ''; this.listened = 0; this.lastT = 0; this.counted = '';
    const tok = ++this.loadTok;
    const go = () => {
      if (tok !== this.loadTok) return;
      if (isDownloaded(t.id)) {
        localUrl(t.id).then((u) => { if (tok === this.loadTok) this.startPlaying(u ?? t.url, t, tok); });
        return;
      }
      if (offlineNow.value || Date.now() - this.streamDead < 20000) {
        // offline (or the server just failed to answer) and this song isn't downloaded: hop to the next one that is, otherwise say so
        const q = this.queue.value;
        let n = q.findIndex((x, k) => k > i && isDownloaded(x.id));
        if (n < 0 && this.repeat.value === 'all') n = q.findIndex((x, k) => k < i && isDownloaded(x.id));
        if (n >= 0 && n !== i) return this.load(n);
        this.halt('Not downloaded – connect to play this');
        return;
      }
      this.startPlaying(t.url, t, tok);
    };
    // Cutting a playing song dead (or starting one mid-wave) makes a click: fade the old one out quickly, fade the new one in.
    const a = this.audio;
    if (!a.paused && a.src && !this.fading && a.volume > 0.02 && !document.hidden) {
      this.ramping = true;
      const v0 = a.volume, t0 = performance.now();
      const step = () => {
        if (tok !== this.loadTok) return;
        const k = document.hidden ? 1 : Math.min(1, (performance.now() - t0) / 70);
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
    if (document.hidden) {
      // Background: no fade-in. It needs timers, which the phone holds back in the background – the next song
      // would play silently until Juice is opened again. Start at full level straight away.
      this.ramping = false;
      a.volume = this.level(t);
      a.src = src;
      const bm0 = t.audiobook ? positions.value[t.id] : undefined;
      if (bm0) a.addEventListener('loadedmetadata', () => { if (tok === this.loadTok && a === this.audio) a.currentTime = Math.max(0, bm0.pos - 3); }, { once: true });
      a.play().catch(() => {});
      return;
    }
    this.ramping = true;
    a.volume = 0;
    a.src = src;
    const restore = () => { if (tok === this.loadTok) { this.ramping = false; if (!this.fading) a.volume = this.level(this.current.value); } };
    a.addEventListener('playing', () => {
      if (tok !== this.loadTok || a !== this.audio) return;
      const to = this.level(t), t0 = performance.now();
      const step = () => {
        if (tok !== this.loadTok || a !== this.audio || this.fading || !this.ramping) return; // !ramping: already at full level (background)
        const k = Math.min(1, (performance.now() - t0) / 120);
        a.volume = to * k;
        if (k < 1) setTimeout(step, 12); else restore();
      };
      step();
    }, { once: true });
    setTimeout(restore, 8000); // safety: never stay silent
    const bm = t.audiobook ? positions.value[t.id] : undefined;
    if (bm) a.addEventListener('loadedmetadata', () => { if (tok === this.loadTok && a === this.audio) a.currentTime = Math.max(0, bm.pos - 3); }, { once: true }); // a few seconds back to pick the thread up again
    a.play().catch(() => {});
  }
  private loadTok = 0;
  private fails = 0; // songs that failed to play in a row
  private streamDead = 0; // when a stream last failed: for a short while only downloaded songs are tried
  private halt(msg: string) {
    showToast(msg);
    this.ramping = false;
    this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load();
    this.playing.value = false; this.buffering.value = false;
  }
  private lastBookmarkT = 0;
  swap(m: Map<string, Track>) {
    this.queue.value = this.queue.value.map((t) => m.get(t.id) ?? t);
    this.original = this.original.map((t) => m.get(t.id) ?? t);
  }
  userPause() { this.audio.pause(); }
  toggle() {
    if (!this.current.value) return;
    if (this.audio.paused) this.audio.play().catch(() => {}); else this.userPause();
  }
  next(auto = false) {
    const q = this.queue.value;
    if (!q.length) return;
    if (auto && this.repeat.value === 'one') {
      endPlay(); this.playKey = ''; this.listened = 0; this.lastT = 0; this.counted = ''; // each time round is its own play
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
    endPlay();
    this.userPause();
    this.audio.removeAttribute('src');
    this.queue.value = [];
    this.index.value = -1;
    this.position.value = this.duration.value = 0;
  }

  private syncMediaSession() {
    const t = this.current.value;
    if (!t) return;
    const meta = { title: t.title, artist: t.artist, album: t.album };
    if (!NATIVE) {
      MediaSession.setMetadata({ ...meta, artwork: t.cover ? [{ src: t.cover, sizes: '512x512', type: 'image/jpeg' }] : [] }).catch(() => {});
      return;
    }
    // Android: the native side would download an http cover itself – without internet that error closed the whole app.
    // So the picture is fetched here (works offline for downloaded songs) and handed over as data; no picture if that fails.
    MediaSession.setMetadata({ ...meta, artwork: [] }).catch(() => {});
    if (!t.cover) return;
    coverData(t.cover).then((src) => {
      if (src && this.current.value?.id === t.id) MediaSession.setMetadata({ ...meta, artwork: [{ src, sizes: '512x512', type: 'image/jpeg' }] }).catch(() => {});
    });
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
const NATIVE = !!(window as any).Capacitor?.isNativePlatform?.();
/** A cover as a small JPEG data URL (for the Android media controls), or null when it can't be had. */
async function coverData(url: string): Promise<string | null> {
  try {
    let r = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (!r?.ok) { const u = await cachedImg(url); r = u ? await fetch(u) : null; } // offline: the saved copy
    if (!r?.ok) return null;
    const bmp = await createImageBitmap(await r.blob());
    const k = Math.min(1, 512 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return c.toDataURL('image/jpeg', 0.85);
  } catch { return null; }
}
export const player = new Player();
