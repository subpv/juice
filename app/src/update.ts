// Updates: the Android app is updated by BrochStore (store.maidev.dk), so the app has no update banner of its own.
// The Windows/Fedora app shows the server's own copy of the interface: "update" there = load the server's newer copy.
import { player, session } from './store';

const parts = (v: string) => v.replace(/^v/, '').split(/[.-]/).map((n) => parseInt(n) || 0);
const isNewer = (a: string, b: string) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
};

declare const __APP_VERSION__: string;
export const isDesktopApp = () => document.documentElement.classList.contains('desktop-app');

/** Desktop app only: reloads when the server runs a newer version (never while music plays, unless asked). */
export async function checkForUpdate(manual = false): Promise<'newer' | 'latest' | 'error' | 'unsupported'> {
  if (!isDesktopApp()) return 'unsupported';
  const s = session.value;
  try {
    const res = await fetch(`${s?.serverUrl ?? location.origin}/app/latest.json`, { cache: 'no-store' });
    if (!res.ok) return 'error';
    const latest = await res.json();
    if (!latest.version || !isNewer(latest.version, __APP_VERSION__)) return 'latest';
    if (!manual && player.playing.value) return 'newer'; // never cut the music for a background check
    if (!manual && sessionStorage.getItem('juice.reloadedFor') === latest.version) return 'newer'; // already tried: no loop
    sessionStorage.setItem('juice.reloadedFor', latest.version);
    try { for (const k of await caches.keys()) if (!k.startsWith('juice-offline') && !k.startsWith('juice-img')) await caches.delete(k); } catch { /* no cache API */ }
    location.reload();
    return 'newer';
  } catch { return 'error'; }
}
