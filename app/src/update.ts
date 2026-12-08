import { signal } from '@preact/signals';
import { session } from './store';

export interface UpdateInfo { version: string; url: string; notes?: string }
export const update = signal<UpdateInfo | null>(null);

const isAndroidApp = () => (window as any).Capacitor?.getPlatform?.() === 'android';
const parts = (v: string) => v.replace(/^v/, '').split(/[.-]/).map((n) => parseInt(n) || 0);
export const isNewer = (a: string, b: string) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
};

/** Android only: ask the server whether a newer APK is available. `manual` ignores a earlier "Later". */
export async function checkForUpdate(manual = false): Promise<'newer' | 'latest' | 'error' | 'unsupported'> {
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

/** idle → downloading (with %) → installing (Android's own install screen is open). */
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
