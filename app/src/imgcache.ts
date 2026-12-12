// Every cover and artist picture is kept as a small copy on the device, so pictures stay when the server can't be reached.
const CACHE = 'juice-img-v1';
const supported = typeof caches !== 'undefined';
const local = new Map<string, string>(); // cache key -> blob: URL

/** Same picture = same key, whatever media key (?k=) the URL carries. */
function keyFor(url: string): string | null {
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
  try {
    let r = await (await caches.open(CACHE)).match(k);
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
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return await new Promise<Blob>((ok) => c.toBlob((b) => ok(b ?? blob), 'image/jpeg', 0.85));
  } catch { return blob; }
}

let running = false;
/** Saves every picture in the list that isn't saved yet (3 at a time, in the background) and forgets the ones no longer used. */
export async function keepImages(urls: string[]) {
  if (!supported || running) return;
  running = true;
  try {
    const c = await caches.open(CACHE);
    const want = new Map<string, string>();
    for (const u of urls) { const k = keyFor(u); if (k) want.set(k, u); }
    const have = new Set((await c.keys()).map((r) => r.url));
    for (const k of have) if (!want.has(k)) { await c.delete(k); const b = local.get(k); if (b) { URL.revokeObjectURL(b); local.delete(k); } }
    const todo = [...want].filter(([k]) => !have.has(k));
    for (let i = 0; i < todo.length; i += 3) {
      if (!navigator.onLine) break;
      await Promise.all(todo.slice(i, i + 3).map(async ([k, u]) => {
        try {
          const r = await fetch(u);
          if (!r.ok) return;
          const b = await shrink(await r.blob());
          await c.put(k, new Response(b, { headers: { 'Content-Type': b.type || 'image/jpeg' } }));
        } catch { /* try again next time */ }
      }));
    }
  } catch { /* storage full or unavailable: pictures just load from the server */ } finally {
    running = false;
  }
}
