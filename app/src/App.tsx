import { useEffect } from 'preact/hooks';
import { PlayerBar, Sheet } from './components';
import { QueuePanel, queueOpen } from './queue';
import { FeedbackSheet, feedbackOpen } from './feedback';
import * as I from './icons';
import { Albums, Artists, Collection, Login, Playlists, SearchView, Settings, Songs, Upload } from './views';
import { refresh, session, toast, view } from './store';
import { checkForUpdate, dismissUpdate, installUpdate, update } from './update';

const NAV = [
  ['songs', 'Songs', I.Music], ['albums', 'Albums', I.Disc], ['artists', 'Artists', I.User],
  ['playlists', 'Playlists', I.List], ['search', 'Search', I.Search], ['upload', 'Upload', I.Up], ['settings', 'Settings', I.Gear],
] as const;

export function App() {
  useEffect(() => { refresh(); checkForUpdate(); }, [session.value?.token]);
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
          <span>Juice {update.value.version} is available{update.value.notes ? ` – ${update.value.notes}` : ''}</span>
          <button class="pill small" onClick={installUpdate}>Update</button>
          <button class="link" onClick={dismissUpdate}>Later</button>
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
