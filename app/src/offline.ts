import { signal } from '@preact/signals';
import type { Track } from './types';

/**
 * Offline downloads. Songs (and their covers) are kept in the browser's Cache Storage, so they survive app restarts and need no
 * extra permissions. Playback from a download goes through a blob: URL.
 */
const CACHE = 'juice-offline-v1';
const keyOf = (id: string, what: 'a' | 'c') => `${location.origin}/__juice_offline/${what}/${id}`;

export const downloaded = signal<Record<string, number>>(JSON.parse(localStorage.getItem('juice.dl') ?? '{}')); // id → bytes
export const downloading = signal<Record<string, number>>({}); // id → 0..1
export const online = signal(typeof navigator === 'undefined' ? true : navigator.onLine);
addEventListener('online', () => (online.value = true));
addEventListener('offline', () => (online.value = false));

const saveIndex = () => localStorage.setItem('juice.dl', JSON.stringify(downloaded.value));
const supported = typeof caches !== 'undefined';
export const offlineSupported = supported;

const urls = new Map<string, string>(); // id → blob: URL for audio
const coverUrls = new Map<string, string>();

export const isDownloaded = (id: string) => id in downloaded.value;
export const totalBytes = () => Object.values(downloaded.value).reduce((a, b) => a + b, 0);

/** blob: URL for a downloaded song (null when it isn't downloaded / cache entry is gone). */
export async function localUrl(id: string): Promise<string | null> {
  if (!supported || !isDownloaded(id)) return null;
  const have = urls.get(id);
  if (have) return have;
  const r = await (await caches.open(CACHE)).match(keyOf(id, 'a'));
  if (!r) { const d = { ...downloaded.value }; delete d[id]; downloaded.value = d; saveIndex(); return null; }
  const u = URL.createObjectURL(await r.blob());
  urls.set(id, u);
  return u;
}

/** Covers of downloaded songs, as blob: URLs, so the library looks right with no connection. */
export async function localCovers(ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (!supported) return out;
  const c = await caches.open(CACHE);
  for (const id of ids) {
    if (!isDownloaded(id)) continue;
    let u = coverUrls.get(id);
    if (!u) {
      const r = await c.match(keyOf(id, 'c'));
      if (!r) continue;
      u = URL.createObjectURL(await r.blob());
      coverUrls.set(id, u);
    }
    out.set(id, u);
  }
  return out;
}

async function fetchWithProgress(url: string, onProgress: (f: number) => void) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const total = Number(res.headers.get('content-length')) || 0;
  const type = res.headers.get('content-type') ?? 'audio/mpeg';
  if (!res.body) { const b = await res.blob(); onProgress(1); return { blob: b, type }; }
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    if (total) onProgress(Math.min(0.99, got / total));
  }
  return { blob: new Blob(parts as BlobPart[], { type }), type };
}

export async function download(t: Track): Promise<void> {
  if (!supported) throw new Error('Downloads are not supported here');
  if (isDownloaded(t.id) || t.id in downloading.value) return;
  downloading.value = { ...downloading.value, [t.id]: 0 };
  try {
    navigator.storage?.persist?.().catch(() => {});
    const { blob, type } = await fetchWithProgress(t.url, (f) => (downloading.value = { ...downloading.value, [t.id]: f }));
    const c = await caches.open(CACHE);
    await c.put(keyOf(t.id, 'a'), new Response(blob, { headers: { 'Content-Type': type } }));
    if (t.cover) {
      try { const r = await fetch(t.cover); if (r.ok) await c.put(keyOf(t.id, 'c'), r); } catch { /* cover is optional */ }
    }
    downloaded.value = { ...downloaded.value, [t.id]: blob.size };
    saveIndex();
  } finally {
    const d = { ...downloading.value }; delete d[t.id]; downloading.value = d;
  }
}

export async function downloadMany(list: Track[], onEach?: (done: number, total: number) => void) {
  const todo = list.filter((t) => !isDownloaded(t.id));
  let done = 0, failed = 0;
  for (let i = 0; i < todo.length; i += 2) { // two at a time
    await Promise.all(todo.slice(i, i + 2).map((t) => download(t).catch(() => { failed++; })));
    done = Math.min(todo.length, i + 2);
    onEach?.(done, todo.length);
  }
  return { count: todo.length - failed, failed };
}

export async function removeDownload(id: string) {
  if (supported) { const c = await caches.open(CACHE); await c.delete(keyOf(id, 'a')); await c.delete(keyOf(id, 'c')); }
  for (const m of [urls, coverUrls]) { const u = m.get(id); if (u) { URL.revokeObjectURL(u); m.delete(id); } }
  const d = { ...downloaded.value }; delete d[id]; downloaded.value = d; saveIndex();
}
export async function removeAllDownloads() {
  if (supported) await caches.delete(CACHE);
  for (const m of [urls, coverUrls]) { for (const u of m.values()) URL.revokeObjectURL(u); m.clear(); }
  downloaded.value = {}; saveIndex();
}

export const fmtBytes = (n: number) => (!n ? "0 MB" : n > 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${Math.max(1, Math.round(n / 1e6))} MB`);
