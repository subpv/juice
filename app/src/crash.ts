import { session, view, player } from './store';
import { platform } from './feedback';
declare const __APP_VERSION__: string;

/** Automatic crash reports: uncaught errors go to the server as a "crash" feedback (→ GitHub issue). Deduped + capped on both ends. */
const NOISE = /ResizeObserver|Failed to fetch|NetworkError|Load failed|AbortError|NotAllowedError|The play\(\) request|Session expired|network|Script error/i;
const MAX_PER_RUN = 3;
let sent = 0;
const done = new Set<string>(JSON.parse(localStorage.getItem('juice.crashSigs') ?? '[]'));

export function report(err: unknown, where: string) {
  try {
    const s = session.value;
    if (!s || sent >= MAX_PER_RUN) return;
    const e = err instanceof Error ? err : new Error(typeof err === 'string' ? err : JSON.stringify(err)?.slice(0, 200) ?? 'unknown error');
    const msg = `${e.name}: ${e.message}`;
    if (NOISE.test(msg) || NOISE.test(e.name)) return;
    const stack = (e.stack ?? '').split('\n').slice(1, 8).join('\n').replace(/https?:\/\/[^\s/]+/g, '');
    const signature = `${__APP_VERSION__}|${msg}|${(stack.split('\n')[0] ?? '').replace(/:\d+:\d+/g, '')}`;
    if (done.has(signature)) return;
    done.add(signature);
    localStorage.setItem('juice.crashSigs', JSON.stringify([...done].slice(-50)));
    sent++;
    const v = view.value, t = player.current.value;
    fetch(`${s.serverUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` },
      body: JSON.stringify({
        kind: 'crash', signature,
        text: `${msg}\n\n${where}\n${stack}`.slice(0, 3500),
        screen: v.name === 'collection' ? `${v.kind}:${v.key}` : v.name,
        version: __APP_VERSION__, platform: platform(),
        nowPlaying: t ? `${t.artist} – ${t.title}` : '', device: navigator.userAgent.slice(0, 120),
      }),
      keepalive: true,
    }).catch(() => {});
  } catch { /* the reporter itself must never throw */ }
}

export function installCrashReporter() {
  window.addEventListener('error', (e) => report(e.error ?? e.message, 'window.onerror'));
  window.addEventListener('unhandledrejection', (e) => report(e.reason, 'unhandled promise rejection'));
}
