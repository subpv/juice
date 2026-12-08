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

/** Android only: ask the server whether a newer APK is available. */
export async function checkForUpdate() {
  const s = session.value;
  if (!s || s.mode !== 'server' || !isAndroidApp()) return;
  try {
    const { App } = await import('@capacitor/app');
    const installed = (await App.getInfo()).version;
    const res = await fetch(`${s.serverUrl}/app/latest.json`, { cache: 'no-store' });
    if (!res.ok) return;
    const latest = await res.json();
    if (isNewer(latest.version, installed) && localStorage.getItem('juice.skipUpdate') !== latest.version)
      update.value = { version: latest.version, url: `${s.serverUrl}${latest.apk ?? '/app/juice.apk'}`, notes: latest.notes };
  } catch { /* offline / old server: ignore */ }
}

export async function installUpdate() {
  const u = update.value;
  if (!u) return;
  const { Browser } = await import('@capacitor/browser');
  await Browser.open({ url: u.url }); // browser downloads the APK, Android asks to install
}

export function dismissUpdate() {
  if (update.value) localStorage.setItem('juice.skipUpdate', update.value.version);
  update.value = null;
}
