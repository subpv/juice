import '@jofr/capacitor-media-session';
import { render } from 'preact';
import { App } from './App';
import { installCrashReporter } from './crash';
import { DEFAULT_SERVER } from './api';
import './styles.css';

installCrashReporter();

const isTauri = !!(window as any).__TAURI_INTERNALS__;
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
      const r = await fetch(DEFAULT_SERVER + '/api/health', { signal: AbortSignal.timeout(4000) });
      if (r.ok) { location.replace(DEFAULT_SERVER + '/?shell=desktop'); return; }
    } catch { /* server unreachable: use the bundled app */ }
  }
  render(<App />, document.getElementById('app')!);
}
start();
if ((window as any).Capacitor?.getPlatform?.() === 'android') import('./auto').then((m) => m.startAuto()).catch(() => {});
