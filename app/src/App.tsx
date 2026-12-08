import { useEffect } from 'preact/hooks';
import { PlayerBar, Sheet } from './components';
import { QueuePanel, queueOpen } from './queue';
import { FeedbackSheet, feedbackOpen } from './feedback';
import * as I from './icons';
import { Albums, Artists, Collection, Login, Playlists, SearchView, Settings, Songs, Upload } from './views';
import { refresh, session, toast, view } from './store';
import { checkForUpdate, dismissUpdate, installUpdate, update, updateState } from './update';

const NAV = [
  ['songs', 'Songs', I.Music], ['albums', 'Albums', I.Disc], ['artists', 'Artists', I.User],
  ['playlists', 'Playlists', I.List], ['search', 'Search', I.Search], ['upload', 'Upload', I.Up], ['settings', 'Settings', I.Gear],
] as const;

export function App() {
  useEffect(() => { refresh(); checkForUpdate(); }, [session.value?.token]);
  // Swipe in from the left screen edge = back (album / artist / playlist → list)
  useEffect(() => {
    let s: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => { s = e.pointerType !== 'mouse' && e.clientX < 28 ? { x: e.clientX, y: e.clientY } : null; };
    const up = (e: PointerEvent) => {
      if (!s) return;
      const dx = e.clientX - s.x, dy = Math.abs(e.clientY - s.y);
      s = null;
      const v = view.value;
      if (dx > 90 && dy < 70 && v.name === 'collection') view.value = { name: v.kind === 'playlist' ? 'playlists' : v.kind === 'album' ? 'albums' : 'artists' } as never;
    };
    addEventListener('pointerdown', down); addEventListener('pointerup', up);
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointerup', up); };
  }, []);
  if (!session.value) return <Login />;
  const v = view.value;
  const active = v.name === 'collection' ? (v.kind === 'playlist' ? 'playlists' : v.kind + 's') : v.name;
  return (
    <div class="shell">
      <nav class="nav">
        <div class="brand"><img src="/favicon.svg" alt="" width="34" height="34" /><span>Juice</span></div>
        {NAV.map(([n, label, Icon]) => (
          <button class={active === n ? 'active' : ''} onClick={() => (view.value = { name: n } as never)}>
            <Icon size={22} /><span>{label}</span>
          </button>
        ))}
        <button class="feedbackbtn" onClick={() => (feedbackOpen.value = true)}><I.Chat size={22} /><span>Feedback</span></button>
      </nav>
      <main class="main" key={v.name === 'collection' ? v.kind + v.key : v.name}>
        {v.name === 'songs' && <Songs />}
        {v.name === 'albums' && <Albums />}
        {v.name === 'artists' && <Artists />}
        {v.name === 'playlists' && <Playlists />}
        {v.name === 'search' && <SearchView />}
        {v.name === 'upload' && <Upload />}
        {v.name === 'settings' && <Settings />}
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
      {queueOpen.value && <QueuePanel />}
      <FeedbackSheet />
      {toast.value && <div class="toast">{toast.value}</div>}
    </div>
  );
}
