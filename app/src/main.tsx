import '@jofr/capacitor-media-session';
import { render } from 'preact';
import { App } from './App';
import { installCrashReporter } from './crash';
import { DEFAULT_SERVER } from './api';
import './styles.css';

installCrashReporter();

const isTauri = !!(window as any).__TAURI_INTERNALS__ || !!(window as any).__TAURI__ || location.protocol === 'tauri:' || location.hostname === 'tauri.localhost' || /tauri/i.test(navigator.userAgent);
const params = new URLSearchParams(location.search);
if (params.get('shell') === 'desktop') localStorage.setItem('juice.shell', 'desktop');
if (isTauri || localStorage.getItem('juice.shell') === 'desktop') {
  document.documentElement.classList.add('desktop-app');
  addEventListener('contextmenu', (e) => { if (!(e.target as HTMLElement).closest('input,textarea')) e.preventDefault(); });
}

// The desktop app opens the server's own copy of the app, so a server update updates the desktop app too.
// Bundled copy below is only the fallback when the server cannot be reached.
async function start() {
  if (isTauri && location.origin !== DEFAULT_SERVER) {
    try {
      // no AbortSignal.timeout / CORS reliance: older WebKitGTK lacks the first, and a no-cors request is enough to know the server answers
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 5000);
      await fetch(DEFAULT_SERVER + '/api/health', { signal: ctl.signal, mode: 'no-cors', cache: 'no-store' });
      clearTimeout(timer);
      location.replace(DEFAULT_SERVER + '/?shell=desktop');
      return;
    } catch (e) { (window as any).__juiceOffline = String((e as Error)?.message ?? e).slice(0, 60); /* server unreachable: use the bundled app */ }
  }
  render(<App />, document.getElementById('app')!);
}
start();
if ((window as any).Capacitor?.getPlatform?.() === 'android') {
  import('./auto').then((m) => m.startAuto()).catch(() => {});
  import('./cast').then((m) => m.startCast()).catch(() => {});
}
