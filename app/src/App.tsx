import { h, render } from 'preact';
import { useEffect } from 'preact/hooks';
import { LibTabs, holdTab, PlayerBar, Sheet, closeNow, nowOpen, sheetTrack } from './components';
import { QueuePanel, queueOpen } from './queue';
import { Wrapped, wrappedOpen } from './wrapped';
import { FeedbackSheet, feedbackOpen } from './feedback';
import * as I from './icons';
import { Home } from './home';
import { online } from './offline';
import { TransitionSheet } from './fxui';
import { AutoLyricsTool, Dupes } from './tools';
import { EditSheet, LyricsEditor, editing, lyricsEditing } from './edit';
import { plMenu, PlaylistMenu, Albums, Audiobooks, collectionBack, Artists, Collection, Login, Playlists, SearchView, Settings, Songs, Upload } from './views';
import { loading, player, refresh, session, showToast, startSession, toast, view } from './store';
import { DEFAULT_SERVER, ssoExchange } from './api';
import { buzz } from './gestures';
import { Dialog, cancelDialog } from './dialog';
import { checkForUpdate, dismissUpdate, installUpdate, update, updateState } from './update';

const NAV = [
  ['home', 'Home', I.Home], ['songs', 'Songs', I.Music], ['albums', 'Albums', I.Disc], ['artists', 'Artists', I.User],
  ['playlists', 'Playlists', I.List], ['audiobooks', 'Audiobooks', I.Wave], ['search', 'Search', I.Search], ['upload', 'Upload', I.Up], ['settings', 'Settings', I.Gear],
] as const;

/** Close whatever lies on top (dialog, edit sheet, menu, queue, player…); false if nothing was open. Back button + Escape. */
function closeTop() {
  if (cancelDialog()) return true;
  if (editing.value) { editing.value = null; return true; }
  if (lyricsEditing.value) { lyricsEditing.value = null; return true; }
  if (plMenu.value) { plMenu.value = null; return true; }
  if (sheetTrack.value) { sheetTrack.value = null; return true; }
  if (queueOpen.value) { queueOpen.value = false; return true; }
  if (feedbackOpen.value) { feedbackOpen.value = false; return true; }
  if (nowOpen.value) { closeNow(); return true; }
  return false;
}

const LIB = ['songs', 'albums', 'artists', 'playlists', 'audiobooks'];
const PHONE_NAV = [['home', 'Home', I.Home], ['library', 'Library', I.Music], ['search', 'Search', I.Search], ['upload', 'Upload', I.Up]] as const;
let lastLib = 'songs';

const ORDER = ['home', 'songs', 'albums', 'artists', 'playlists', 'audiobooks', 'search', 'upload', 'settings', 'dupes', 'autolyrics'];
const tabOf = (v: { name: string; kind?: string; key?: string }) => ORDER.indexOf(v.name === 'collection' ? collectionBack({ kind: v.kind!, key: v.key! }) : v.name);
const pageKey = (v: { name: string; kind?: string; key?: string }) => (v.name === 'collection' ? v.kind + ':' + v.key : v.name);
// while a page is dragged sideways, the neighbouring page is drawn next to it (instead of a black gap)
const PEEK: Record<string, () => any> = { songs: () => h(Songs, null), albums: () => h(Albums, null), artists: () => h(Artists, null), playlists: () => h(Playlists, null), audiobooks: () => h(Audiobooks, null) };
let peek: { el: HTMLElement; n: number; side: number; w: number } | null = null;
const peekAt = (dx: number) => peek ? peek.side * peek.w + dx * 0.85 : 0;
/** a picture of the current page that can slide away while the real page (and its tab bar) stays where it is */
const makeGhost = (main: HTMLElement) => {
  const r = main.getBoundingClientRect();
  const g = main.cloneNode(true) as HTMLElement;
  g.className = 'main pageghost' + (main.classList.contains('lib') ? ' lib' : ''); g.setAttribute('aria-hidden', 'true'); // keep 'lib': without it the picture's header and spacing differ from the page (it jumped/grew)
  Object.assign(g.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: '4', animation: 'none', translate: 'none', transition: 'none', transformOrigin: '50% 100%', willChange: 'transform,opacity' });
  document.body.appendChild(g);
  g.scrollTop = main.scrollTop;
  return g;
};
let handGhost: HTMLElement | null = null; // the dragged picture, handed over to the page switch when a swipe is let go
const dropPeek = () => { if (!peek) return; const el = peek.el; peek = null; render(null, el); el.remove(); };
const showPeek = (n: number, side: number, m: HTMLElement) => {
  if (peek && peek.n === n) return;
  dropPeek();
  const r = m.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'main lib pageghost tabswitch'; el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: '3', animation: 'none', translate: 'none', willChange: 'transform' });
  document.body.appendChild(el);
  // show the neighbour where it was left, not at the top (it jumped to the top and back while swiping in)
  const want: number = (window as any).__scroll?.get(LIB[n]) ?? 0;
  (window as any).__scrollWant = want; // long lists render far enough down to reach it
  render(PEEK[LIB[n]](), el);
  (window as any).__scrollWant = 0;
  const p = { el, n, side, w: r.width }, t0 = performance.now();
  const put = () => {
    if (peek !== p) return;
    el.scrollTop = want;
    if (Math.abs(el.scrollTop - want) > 1 && performance.now() - t0 < 1500) requestAnimationFrame(put); // content still growing
  };
  peek = p; put();
};
let holdT: ReturnType<typeof setTimeout> | undefined;
let rigid = false; // a swipe was let go with the neighbour page dragged in: the old page then leaves exactly as fast as that one arrives (no gaps, no wobble)
let dragX = 0; // how far the finger had already pulled the page when it was let go: the card flies on from there
let navDir = 0, lastKey = '', lastIdx = -1, lastColl = false;
view.subscribe((v) => {
  const k = pageKey(v as never), idx = tabOf(v as never), coll = v.name === 'collection';
  const oldKey = lastKey, oldIdx = lastIdx, oldColl = lastColl;
  lastKey = k; lastIdx = idx; lastColl = coll;
  if (!oldKey || k === oldKey) return;
  navDir = idx !== oldIdx ? (idx > oldIdx ? 1 : -1) : coll ? 1 : oldColl ? -1 : 0;
  if (coll && !oldColl) navDir = 1;
  if (!coll && oldColl) navDir = -1;
  if (!navDir) return;
  const main = document.querySelector('.main:not(.pageghost)') as HTMLElement | null;
  if (!main || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dir = navDir;
  const g = handGhost ?? makeGhost(main);
  handGhost = null;
  // like a card swiped away: the old page flies off sideways while the next one is already there and settles in
  const from = dragX; dragX = 0;
  const wide = innerWidth > 800; // on a big screen: a short, calm slide instead
  const far = wide ? 14 : 112;
  const stick = rigid; rigid = false;
  const an = g.animate(stick ? [
    { transform: `translateX(${from}px)` },
    { transform: `translateX(${-dir * 100}%)` },
  ] : [
    { transform: `translateX(${from}px)`, opacity: 1 },
    { transform: `translateX(${-dir * far}%)`, opacity: wide ? 0 : 0.2, offset: 0.8 },
    { transform: `translateX(${-dir * (far + 8)}%)`, opacity: 0 },
  ], { duration: wide ? 170 : 190, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'forwards' });
  an.onfinish = an.oncancel = () => g.remove();
});

// single sign-on: the server sends the browser back with a one-time code (?sso=…), the Android app via dk.maidev.juice://sso?code=…
const finishSso = async (code: string, server: string) => {
  try { startSession(await ssoExchange(server, code)); }
  catch (e) { showToast((e as Error).message === 'Failed to fetch' ? 'Cannot reach server' : (e as Error).message); }
};
export function App() {
  useEffect(() => { refresh(); checkForUpdate(); }, [session.value?.token]);
  useEffect(() => {
    const code = new URLSearchParams(location.search).get('sso');
    if (!code) return;
    history.replaceState(null, '', location.pathname + location.hash);
    finishSso(code, DEFAULT_SERVER);
  }, []);
  useEffect(() => {
    let h: { remove: () => void } | undefined;
    (async () => {
      if (!(window as any).Capacitor?.isNativePlatform?.()) return;
      const { App: Cap } = await import('@capacitor/app');
      h = await Cap.addListener('appUrlOpen', async (e) => {
        if (!e.url.startsWith('dk.maidev.juice://sso')) return;
        const code = new URL(e.url).searchParams.get('code');
        import('@capacitor/browser').then((b) => b.Browser.close()).catch(() => {});
        const server = localStorage.getItem('juice.ssoServer');
        if (code && server) finishSso(code, server);
      });
    })();
    return () => h?.remove();
  }, []);
  useEffect(() => { // desktop apps: look again whenever the window comes back, at most every 10 minutes
    let last = Date.now();
    const on = () => { if (document.visibilityState === 'visible' && Date.now() - last > 10 * 60e3) { last = Date.now(); checkForUpdate(); } };
    document.addEventListener('visibilitychange', on); addEventListener('focus', on);
    return () => { document.removeEventListener('visibilitychange', on); removeEventListener('focus', on); };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === 'Escape' && !wrappedOpen.value && closeTop()) { e.preventDefault(); return; } // Wrapped closes itself
      // typing fields keep their keys; sliders (seek, volume) and buttons do not: Space always means play/pause
      if (el.closest('textarea,select,[contenteditable]') || (el.closest('input') && (el as HTMLInputElement).type !== 'range' && (el as HTMLInputElement).type !== 'checkbox')) return;
      if (e.code === 'Space' && !e.repeat && !document.querySelector('.dlg-scrim, .scrim, .wrapped')) { e.preventDefault(); player.toggle(); }
      else if (e.code === 'Space' && !el.closest('button')) e.preventDefault();
      else if (e.ctrlKey && e.key === 'ArrowRight') player.next();
      else if (e.ctrlKey && e.key === 'ArrowLeft') player.prev();
      else if (e.key === '/') { e.preventDefault(); view.value = { name: 'search' }; }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    let h: { remove: () => void } | undefined;
    (async () => {
      if ((window as any).Capacitor?.getPlatform?.() !== 'android') return;
      const { App: Cap } = await import('@capacitor/app');
      h = await Cap.addListener('backButton', () => {
        const v = view.value;
        if (closeTop()) return;
        if (wrappedOpen.value) { wrappedOpen.value = false; return; }
        if (v.name === 'collection') view.value = { name: collectionBack(v) } as never;
        else if (v.name === 'dupes' || v.name === 'autolyrics') view.value = { name: 'settings' };
        else if (v.name !== 'home') view.value = { name: 'home' };
        else Cap.minimizeApp();
      });
    })();
    return () => h?.remove();
  }, []);
  useEffect(() => {
    let y0 = 0, pulling = false, armed = false;
    const main = () => document.querySelector('.main') as HTMLElement | null;
    const ind = () => document.querySelector('.ptr') as HTMLElement | null;
    const start = (e: TouchEvent) => { const m = main(); pulling = !!m && m.scrollTop <= 0 && !loading.value && !LIB.includes(view.value.name); // library tabs: no pull-to-refresh (loaded at start; Settings → Refresh library)
      y0 = e.touches[0].clientY; armed = false; };
    const move = (e: TouchEvent) => {
      if (!pulling) return;
      const dy = e.touches[0].clientY - y0, i = ind();
      if (dy <= 0 || !i) return;
      e.preventDefault();
      const d = Math.min(dy * 0.5, 90);
      i.style.transform = `translateY(${d}px)`; i.style.opacity = String(Math.min(1, d / 60));
      i.firstElementChild!.setAttribute('style', `transform:rotate(${d * 4}deg)`);
      if (d > 60 && !armed) { armed = true; buzz(15); } else if (d <= 60) armed = false;
    };
    const end = () => {
      const i = ind(); if (!pulling || !i) return;
      pulling = false; i.style.transform = ''; i.style.opacity = '';
      if (armed) refresh();
    };
    addEventListener('touchstart', start, { passive: true }); addEventListener('touchmove', move, { passive: false });
    addEventListener('touchend', end); addEventListener('touchcancel', end);
    return () => { removeEventListener('touchstart', start); removeEventListener('touchmove', move); removeEventListener('touchend', end); removeEventListener('touchcancel', end); };
  }, []);
  useEffect(() => {
    const saved = (window as any).__scroll ??= new Map<string, number>();
    let key = '';
    const sub = view.subscribe((v) => {
      const m = document.querySelector('.main') as HTMLElement | null;
      if (m && key) saved.set(key, m.scrollTop);
      key = v.name === 'collection' ? v.kind + v.key : v.name;
      const want = saved.get(key) ?? 0;
      (window as any).__scrollWant = want; // lists read this so they render far enough down to reach the saved spot at once
      // put the page back where it was: at once, and again while the content is still growing (lists, images)
      const t0 = performance.now();
      const put = () => {
        const n = document.querySelector('.main') as HTMLElement | null;
        if (!n || key === '' || saved.get(key) !== want) return;
        if (Math.abs(n.scrollTop - want) > 1) n.scrollTop = want;
        if (want > 0 && n.scrollHeight - n.clientHeight < want - 1 && performance.now() - t0 < 1500) requestAnimationFrame(put);
        else (window as any).__scrollWant = 0;
      };
      requestAnimationFrame(put);
    });
    return sub;
  }, []);
  useEffect(() => {
    let s: { x: number; y: number; row: boolean; mode: '' | 'x' | 'n'; lx: number; lt: number; v: number } | null = null;
    const main = () => document.querySelector('.main:not(.pageghost)') as HTMLElement | null;
    let dg: HTMLElement | null = null;
    const down = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      s = e.pointerType === 'mouse' || !LIB.includes(view.value.name) || e.clientX < 28 || el.closest('input,textarea,.chips,.scrubber,.shelf-row,.sheet,.queue,.nowplaying,.dlg,.dlg-scrim,.scrim')
        ? null : { x: e.clientX, y: e.clientY, row: !!el.closest('.track'), mode: '', lx: e.clientX, lt: e.timeStamp, v: 0 };
    };
    const move = (e: PointerEvent) => {
      if (!s || s.mode === 'n') return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.mode) {
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
        s.mode = Math.abs(dx) > Math.abs(dy) * 1.6 && !(s.row && dx > 0) ? 'x' : 'n';
      }
      const dt = e.timeStamp - s.lt;
      if (dt > 0) { s.v = 0.6 * s.v + 0.4 * ((e.clientX - s.lx) / dt); s.lx = e.clientX; s.lt = e.timeStamp; } // px per ms, smoothed
      const i = LIB.indexOf(view.value.name), m = main();
      if (s.mode !== 'x' || !m) return;
      const blocked = (dx < 0 && i >= LIB.length - 1) || (dx > 0 && i <= 0); // nothing further that way: rubber-band only
      if (blocked) dropPeek(); else { showPeek(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, m); if (peek) peek.el.style.transform = `translateX(${peekAt(dx)}px)`; }
      if (!dg) { dg = makeGhost(m); m.classList.add('dragging'); } // the real page stays put; its picture follows the finger (under the tab bar)
      dg.style.transform = `translateX(${dx * (blocked ? 0.18 : 0.85)}px)`;
    };
    const up = (e: PointerEvent) => {
      const st = s; s = null;
      const m = main();
      if (!st || st.mode !== 'x' || !m) { dropPeek(); if (dg) { dg.remove(); dg = null; } m?.classList.remove('dragging'); return; }
      const dx = e.clientX - st.x;
      const i = LIB.indexOf(view.value.name), n = i + (dx < 0 ? 1 : -1);
      const flick = Math.abs(dx) > 28 && Math.abs(st.v) > 0.55 && Math.sign(st.v) === Math.sign(dx); // a quick flick counts even over a short distance
      if (!(Math.abs(dx) >= 70 || flick) || n < 0 || n >= LIB.length) {
        const g0 = dg; dg = null;
        if (g0) { const a = g0.animate([{ transform: g0.style.transform }, { transform: 'translateX(0)' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'forwards' }); a.onfinish = a.oncancel = () => { g0.remove(); m.classList.remove('dragging'); }; }
        else m.classList.remove('dragging');
        if (peek) { const pk = peek; peek = null; const a = pk.el.animate([{ transform: `translateX(${pk.side * pk.w + dx * 0.85}px)` }, { transform: `translateX(${pk.side * pk.w}px)` }], { duration: 280, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'forwards' }); a.onfinish = a.oncancel = () => { render(null, pk.el); pk.el.remove(); }; }
        return;
      }
      buzz(8);
      const hadPeek = !!peek;
      if (peek) { const pk = peek; peek = null; const a = pk.el.animate([{ transform: `translateX(${pk.side * pk.w + dx * 0.85}px)` }, { transform: 'translateX(0)' }], { duration: 190, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'forwards' }); a.onfinish = a.oncancel = () => { render(null, pk.el); pk.el.remove(); }; }
      dragX = dx * 0.85; rigid = !!hadPeek; handGhost = dg; dg = null;
      if (hadPeek) { holdTab.value = view.value.name; clearTimeout(holdT); holdT = setTimeout(() => (holdTab.value = null), 200); }
      view.value = { name: LIB[n] } as never; // switches at once; the page that was dragged flies on as a ghost (see view.subscribe)
      if (handGhost) { handGhost.remove(); handGhost = null; } // not taken (no animation wanted)
    };
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, []);
  useEffect(() => {
    let s: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => { s = e.pointerType !== 'mouse' && e.clientX < 28 ? { x: e.clientX, y: e.clientY } : null; };
    const up = (e: PointerEvent) => {
      if (!s) return;
      const dx = e.clientX - s.x, dy = Math.abs(e.clientY - s.y);
      s = null;
      const v = view.value;
      if (dx > 90 && dy < 70 && v.name === 'collection') view.value = { name: collectionBack(v) } as never;
    };
    addEventListener('pointerdown', down); addEventListener('pointerup', up);
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointerup', up); };
  }, []);
  if (!session.value) return <Login />;
  const v = view.value;
  const active = v.name === 'collection' ? collectionBack(v) : v.name === 'dupes' || v.name === 'autolyrics' ? 'settings' : v.name;
  if (LIB.includes(active)) lastLib = active;
  const dir = navDir;
  return (
    <div class="shell">
      <nav class="nav">
        <div class="brand"><img src="/favicon.svg" alt="" width="34" height="34" /><span>Juice</span></div>
        {NAV.map(([n, label, Icon]) => (
          <button class={'dnav' + (active === n ? ' active' : '')} onClick={() => (view.value = { name: n } as never)}>
            <Icon size={22} /><span>{label}</span>
          </button>
        ))}
        {PHONE_NAV.map(([n, label, Icon]) => {
          const on = n === 'library' ? LIB.includes(active) : active === n;
          return (
            <button class={'pnav' + (on ? ' active' : '')} onClick={() => (view.value = { name: n === 'library' ? lastLib : n } as never)}>
              <Icon size={24} /><span>{label}</span>
            </button>
          );
        })}
        <button class="feedbackbtn" onClick={() => (feedbackOpen.value = true)}><I.Chat size={22} /><span>Feedback</span></button>
      </nav>
      {!online.value && <div class="offline" role="status">You’re offline — downloaded songs still play</div>}
      <div class={'ptr' + (loading.value ? ' spin' : '')} aria-hidden="true"><span>⟳</span></div>
      {LIB.includes(v.name) && <div class="libbar"><LibTabs /></div>}
      <main class={'main' + (LIB.includes(v.name) ? ' lib' : '') + (dir ? ' tabswitch' : '')} style={{ '--dx': `${dir * 55}%` }} key={v.name === 'collection' ? v.kind + v.key : v.name}>
        {v.name === 'home' && <Home />}
        {v.name === 'songs' && <Songs />}
        {v.name === 'albums' && <Albums />}
        {v.name === 'artists' && <Artists />}
        {v.name === 'playlists' && <Playlists />}
        {v.name === 'audiobooks' && <Audiobooks />}
        {v.name === 'search' && <SearchView />}
        {v.name === 'upload' && <Upload />}
        {v.name === 'settings' && <Settings />}
        {v.name === 'dupes' && <Dupes />}
        {v.name === 'autolyrics' && <AutoLyricsTool />}
        {v.name === 'collection' && <Collection />}
      </main>
      {update.value && (
        <div class="updatebar">
          <div class="ub-text">
            <b>Juice {update.value.version}</b>
            <span>{update.value.notes || 'A new version is ready'}</span>
          </div>
          <button class={'ub-btn ' + updateState.value.phase} onClick={installUpdate} disabled={updateState.value.phase === 'downloading'}
            style={{ '--pct': `${updateState.value.percent}%` }}>
            <i />
            <em>{updateState.value.phase === 'downloading' ? `${Math.max(0, updateState.value.percent)}%`
              : updateState.value.phase === 'installing' ? 'Installing…'
              : updateState.value.phase === 'error' ? 'Retry' : 'Update'}</em>
          </button>
          {updateState.value.phase === 'idle' && <button class="ub-x" aria-label="Later" onClick={dismissUpdate}>✕</button>}
        </div>
      )}
      <PlayerBar />
      <Sheet />
      <PlaylistMenu />
      {queueOpen.value && <QueuePanel />}
      {wrappedOpen.value && <Wrapped />}
      <FeedbackSheet />
      <EditSheet />
      <LyricsEditor />
      <TransitionSheet />
      <Dialog />
      {toast.value && <div class="toast">{toast.value}</div>}
    </div>
  );
}
