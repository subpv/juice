import { signal } from '@preact/signals';
import { player, session } from './store';

interface UpdateInfo { version: string; url: string; notes?: string }
export const update = signal<UpdateInfo | null>(null);

const isAndroidApp = () => (window as any).Capacitor?.getPlatform?.() === 'android';
const parts = (v: string) => v.replace(/^v/, '').split(/[.-]/).map((n) => parseInt(n) || 0);
const isNewer = (a: string, b: string) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
};

declare const __APP_VERSION__: string;
const isDesktopApp = () => document.documentElement.classList.contains('desktop-app');

/** Windows/Fedora app: the interface comes from the server, so "update" = load the server's newer copy. */
async function checkDesktop(manual: boolean): Promise<'newer' | 'latest' | 'error'> {
  const s = session.value;
  try {
    const res = await fetch(`${s?.serverUrl ?? location.origin}/app/latest.json`, { cache: 'no-store' });
    if (!res.ok) return 'error';
    const latest = await res.json();
    if (!isNewer(latest.version, __APP_VERSION__)) return 'latest';
    if (!manual && player.playing.value) return 'newer'; // never cut the music for a background check
    if (!manual && sessionStorage.getItem('juice.reloadedFor') === latest.version) return 'newer'; // already tried: no loop
    sessionStorage.setItem('juice.reloadedFor', latest.version);
    try { for (const k of await caches.keys()) if (!k.startsWith('juice-offline')) await caches.delete(k); } catch { /* no cache API */ }
    location.reload();
    return 'newer';
  } catch { return 'error'; }
}

export async function checkForUpdate(manual = false): Promise<'newer' | 'latest' | 'error' | 'unsupported'> {
  if (isDesktopApp()) return checkDesktop(manual);
  const s = session.value;
  if (!s || s.mode !== 'server' || !isAndroidApp()) return 'unsupported';
  try {
    const { App } = await import('@capacitor/app');
    const installed = (await App.getInfo()).version;
    const res = await fetch(`${s.serverUrl}/app/latest.json`, { cache: 'no-store' });
    if (!res.ok) return 'error';
    const latest = await res.json();
    if (!isNewer(latest.version, installed)) return 'latest';
    if (manual || localStorage.getItem('juice.skipUpdate') !== latest.version)
      update.value = { version: latest.version, url: `${s.serverUrl}${latest.apk ?? '/app/juice.apk'}`, notes: latest.notes };
    return 'newer';
  } catch { return 'error'; /* offline / old server */ }
}

export const updateState = signal<{ phase: 'idle' | 'downloading' | 'installing' | 'error'; percent: number }>({ phase: 'idle', percent: 0 });

export async function installUpdate() {
  const u = update.value;
  if (!u || updateState.value.phase === 'downloading') return;
  const { registerPlugin } = await import('@capacitor/core');
  const Installer = registerPlugin<any>('Installer');
  updateState.value = { phase: 'downloading', percent: 0 };
  const h = await Installer.addListener('progress', (e: { percent: number }) => (updateState.value = { phase: 'downloading', percent: e.percent }));
  try {
    const r = await Installer.install({ url: u.url });
    updateState.value = r.needsPermission ? { phase: 'idle', percent: 0 } : { phase: 'installing', percent: 100 };
    if (r.started) setTimeout(() => (updateState.value = { phase: 'idle', percent: 0 }), 4000);
  } catch {
    updateState.value = { phase: 'error', percent: 0 };
  } finally { h.remove(); }
}

export function dismissUpdate() {
  if (update.value) localStorage.setItem('juice.skipUpdate', update.value.version);
  update.value = null;
}
