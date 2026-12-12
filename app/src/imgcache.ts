// Every cover and artist picture is kept as a small copy on the device, so pictures stay when the server can't be reached.
const CACHE = 'juice-img-v1';
const supported = typeof caches !== 'undefined';
const local = new Map<string, string>(); // cache key -> blob: URL
let store: Promise<Cache> | null = null;
const open = () => (store ??= caches.open(CACHE)); // opening the cache is slow on Android: do it once
const asking = new Map<string, Promise<string | null>>(); // the same picture asked for by several rows: look it up once

/** Same picture = same key, whatever media key (?k=) the URL carries. Remembered: every row asks on every redraw. */
const keys = new Map<string, string | null>();
function keyFor(url: string): string | null {
  let k = keys.get(url);
  if (k === undefined) { k = makeKey(url); if (keys.size > 20000) keys.clear(); keys.set(url, k); }
  return k;
}
function makeKey(url: string): string | null {
  if (url.startsWith('blob:') || url.startsWith('data:')) return null;
  try {
    const u = new URL(url, location.href);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    u.searchParams.delete('k'); u.searchParams.delete('token');
    return new URL(`/__juice_img/${u.host}${u.pathname}${u.search}`, location.origin).href;
  } catch { return null; }
}

/** The saved copy, if it is already open in memory (no waiting). */
export const peekImg = (url: string) => { const k = keyFor(url); return k ? local.get(k) : undefined; };

/** The saved copy of a picture as a blob: URL, or null. */
export async function cachedImg(url: string): Promise<string | null> {
  const k = keyFor(url);
  if (!k || !supported) return null;
  const have = local.get(k);
  if (have) return have;
  const busy = asking.get(k);
  if (busy) return busy;
  const job = lookup(k, url).finally(() => asking.delete(k));
  asking.set(k, job);
  return job;
}
async function lookup(k: string, url: string): Promise<string | null> {
  try {
    let r = await (await open()).match(k);
    const id = url.match(/\/api\/tracks\/([0-9a-f]+)\/cover/)?.[1];
    if (!r && id) r = await (await caches.open('juice-offline-v1')).match(`${location.origin}/__juice_offline/c/${id}`); // covers saved by older versions with a download
    if (!r) return null;
    const u = URL.createObjectURL(await r.blob());
    local.set(k, u);
    return u;
  } catch { return null; }
}

/** Shrinks a picture to at most 512 px (JPEG): a few thousand covers then take only some tens of MB. */
export async function shrink(blob: Blob, max = 512): Promise<Blob> {
  try {
    if (blob.size < 60e3) return blob; // already small: keep as is
    const probe = await createImageBitmap(blob);
    const k = Math.min(1, max / Math.max(probe.width, probe.height));
    const w = Math.max(1, Math.round(probe.width * k)), h = Math.max(1, Math.round(probe.height * k));
    probe.close();
    const bmp = await createImageBitmap(blob, { resizeWidth: w, resizeHeight: h, resizeQuality: 'medium' });
    if (typeof OffscreenCanvas !== 'undefined') {
      const oc = new OffscreenCanvas(w, h);
      oc.getContext('2d')!.drawImage(bmp, 0, 0); bmp.close();
      return await oc.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
    }
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(bmp, 0, 0); bmp.close();
    return await new Promise<Blob>((ok) => c.toBlob((b) => ok(b ?? blob), 'image/jpeg', 0.85));
  } catch { return blob; }
}

let warmed: Promise<void> | null = null;
/** Opens every saved picture at once (in the background), so going offline shows them instantly instead of one by one. */
export function warmImages() {
  if (!supported) return Promise.resolve();
  return (warmed ??= (async () => {
    try {
      const c = await open();
      const keys = await c.keys();
      for (let i = 0; i < keys.length; i += 40) {
        await Promise.all(keys.slice(i, i + 40).map(async (req) => {
          if (local.has(req.url)) return;
          const r = await c.match(req);
          if (r) local.set(req.url, URL.createObjectURL(await r.blob()));
        }));
        await idle();
      }
    } catch { /* fine: pictures are then looked up one by one */ }
  })());
}
const idle = () => new Promise<void>((ok) => ('requestIdleCallback' in window ? requestIdleCallback(() => ok(), { timeout: 500 }) : setTimeout(ok, 30)));

const saved = new Set<string>(); // keys known to be in the cache
const seenQ: [string, string][] = [];
let seenBusy = false;
/** A picture that was just shown online: save it now if it isn't yet, so what you've looked at is there offline even before the full save has reached it. */
export function rememberImg(url: string) {
  const k = keyFor(url);
  if (!k || !supported || saved.has(k) || local.has(k)) return;
  saved.add(k);
  seenQ.push([k, url]);
  if (seenBusy) return;
  seenBusy = true;
  (async () => {
    try {
      const c = await open();
      while (seenQ.length) {
        const [key, u] = seenQ.shift()!;
        await idle();
        try {
          if (await c.match(key)) continue;
          const r = await fetch(u);
          if (!r.ok) { saved.delete(key); continue; }
          const b = await shrink(await r.blob());
          await c.put(key, new Response(b, { headers: { 'Content-Type': b.type || 'image/jpeg' } }));
          warmed = null;
        } catch { saved.delete(key); }
      }
    } catch { /* no storage */ } finally { seenBusy = false; }
  })();
}

let running = false;
/** Saves every picture in the list that isn't saved yet (3 at a time, in the background) and forgets the ones no longer used. */
export async function keepImages(urls: string[]) {
  if (!supported || running) return;
  running = true;
  try {
    const c = await open();
    const want = new Map<string, string>();
    for (const u of urls) { const k = keyFor(u); if (k) want.set(k, u); }
    const have = new Set((await c.keys()).map((r) => r.url));
    for (const k of have) if (!want.has(k)) { await c.delete(k); const b = local.get(k); if (b) { URL.revokeObjectURL(b); local.delete(k); } }
    const todo = [...want].filter(([k]) => !have.has(k)); // in list order: artist pictures come first
    for (const k of have) saved.add(k);
    for (let i = 0; i < todo.length; i += 3) {
      if (!navigator.onLine) break;
      await Promise.all(todo.slice(i, i + 3).map(async ([k, u]) => {
        try {
          const r = await fetch(u);
          if (!r.ok) return;
          const b = await shrink(await r.blob());
          await c.put(k, new Response(b, { headers: { 'Content-Type': b.type || 'image/jpeg' } }));
          saved.add(k);
          warmed = null; // a new picture: the next warm-up opens it too
        } catch { /* try again next time */ }
      }));
      await idle(); // only when the phone has nothing else to do: scrolling and playback stay smooth
    }
  } catch { /* storage full or unavailable: pictures just load from the server */ } finally {
    running = false;
  }
}
