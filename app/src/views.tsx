import { Cover, PageHead, TrackList } from './components';
import * as I from './icons';
import {
  createPlaylist, deletePlaylist, error, liked, loading, playlists, player, query, refresh, renamePlaylist,
  session, startSession, tracks, trackById, view, logout,
} from './store';
import { DEFAULT_SERVER, login } from './api';
import { signal } from '@preact/signals';
import { byTrackNo, groupBy } from './util';
import type { Track } from './types';

const PlayAll = ({ list }: { list: Track[] }) => (
  <>
    <button class="pill" disabled={!list.length} onClick={() => player.playList(list, 0)}><I.Play size={18} /> Play</button>
    <button class="pill ghost" disabled={!list.length} onClick={() => { player.shuffle.value = true; player.playList(list, Math.floor(Math.random() * list.length)); }}><I.Shuffle size={18} /> Shuffle</button>
  </>
);

export function Songs() {
  const list = [...tracks.value].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <>
      <PageHead title="Songs"><PlayAll list={list} /></PageHead>
      {error.value && <p class="err">{error.value} <button class="link" onClick={refresh}>Retry</button></p>}
      {loading.value && !list.length ? <p class="muted">Loading…</p> : list.length || error.value ? <TrackList list={list} /> : (
        <p class="muted empty">Your library is empty. Upload music to your server and pull to refresh.</p>
      )}
    </>
  );
}

function Grid({ groups, kind }: { groups: [string, Track[]][]; kind: 'album' | 'artist' }) {
  if (!groups.length) return <p class="muted empty">Nothing here yet.</p>;
  return (
    <div class="grid">
      {groups.map(([name, list]) => (
        <button class="card" onClick={() => (view.value = { name: 'collection', kind, key: name })}>
          <Cover src={list.find((t) => t.cover)?.cover} round={kind === 'artist'} />
          <div class="title">{name}</div>
          <div class="muted small">{kind === 'album' ? list[0].artist : `${list.length} songs`}</div>
        </button>
      ))}
    </div>
  );
}
export const Albums = () => (<><PageHead title="Albums" /><Grid kind="album" groups={groupBy(tracks.value, 'album')} /></>);
export const Artists = () => (<><PageHead title="Artists" /><Grid kind="artist" groups={groupBy(tracks.value, 'artist')} /></>);

export function Playlists() {
  return (
    <>
      <PageHead title="Playlists">
        <button class="pill" onClick={() => { const n = prompt('Playlist name'); if (n) createPlaylist(n); }}><I.Plus size={18} /> New</button>
      </PageHead>
      <div class="grid">
        {playlists.value.map((p) => (
          <button class="card" onClick={() => (view.value = { name: 'collection', kind: 'playlist', key: p.id })}>
            <Cover src={p.trackIds.map((id) => trackById.value.get(id)?.cover).find(Boolean)} />
            <div class="title">{p.name}</div>
            <div class="muted small">{p.trackIds.length} songs</div>
          </button>
        ))}
      </div>
    </>
  );
}

export function Collection() {
  const v = view.value;
  if (v.name !== 'collection') return null;
  let title = v.key, list: Track[] = [], pl;
  if (v.kind === 'playlist') {
    pl = playlists.value.find((p) => p.id === v.key);
    title = pl?.name ?? 'Playlist';
    list = (pl?.trackIds ?? []).map((id) => trackById.value.get(id)).filter(Boolean) as Track[];
  } else {
    const k = v.kind;
    list = tracks.value.filter((t) => t[k] === v.key).sort(v.kind === 'album' ? byTrackNo : (a, b) => a.album.localeCompare(b.album) || byTrackNo(a, b));
  }
  const back = v.kind === 'playlist' ? 'playlists' : v.kind === 'album' ? 'albums' : 'artists';
  return (
    <>
      <button class="link back" onClick={() => (view.value = { name: back } as never)}>‹ {back[0].toUpperCase() + back.slice(1)}</button>
      <PageHead title={title}><PlayAll list={list} /></PageHead>
      {pl && pl.id !== 'liked' && (
        <p class="small">
          <button class="link" onClick={() => { const n = prompt('Rename playlist', pl!.name); if (n) renamePlaylist(pl!.id, n); }}>Rename</button>{' · '}
          <button class="link danger" onClick={() => { if (confirm(`Delete “${pl!.name}”?`)) { deletePlaylist(pl!.id); view.value = { name: 'playlists' }; } }}>Delete</button>
        </p>
      )}
      <TrackList list={list} playlistId={pl?.id} />
    </>
  );
}

export function SearchView() {
  const q = query.value.trim().toLowerCase();
  const hits = q ? tracks.value.filter((t) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(q)) : [];
  return (
    <>
      <PageHead title="Search" />
      <input class="searchbox" type="search" placeholder="Songs, artists, albums" autofocus value={query.value}
        onInput={(e) => (query.value = (e.target as HTMLInputElement).value)} />
      {q ? (hits.length ? <TrackList list={hits} /> : <p class="muted empty">No results for “{query.value}”.</p>) : null}
    </>
  );
}

export function Settings() {
  const s = session.value!;
  return (
    <>
      <PageHead title="Settings" />
      <div class="panel">
        <div><span class="muted">Mode</span> {s.mode === 'demo' ? 'Demo (offline)' : 'Server'}</div>
        {s.mode === 'server' && <div><span class="muted">Server</span> {s.serverUrl}</div>}
        <div><span class="muted">Library</span> {tracks.value.length} songs · {liked.value.size} liked</div>
        <div class="row">
          <button class="pill ghost" onClick={refresh}>Refresh library</button>
          <button class="pill danger" onClick={logout}>{s.mode === 'demo' ? 'Leave demo' : 'Sign out'}</button>
        </div>
      </div>
      <p class="muted small">Juice 0.1.0</p>
    </>
  );
}

const busy = signal(false), loginErr = signal(''), url = signal(DEFAULT_SERVER), pw = signal('');
export function Login() {
  const submit = async (e: Event) => {
    e.preventDefault();
    busy.value = true; loginErr.value = '';
    try { startSession(await login(url.value, pw.value)); }
    catch (err) { loginErr.value = (err as Error).message === 'Failed to fetch' ? 'Cannot reach server' : (err as Error).message; }
    finally { busy.value = false; }
  };
  return (
    <div class="login">
      <img src="/favicon.svg" alt="" width="96" height="96" />
      <h1>Juice</h1>
      <p class="muted">Your music, your server.</p>
      <form onSubmit={submit}>
        <label>Server<input type="url" required value={url.value} onInput={(e) => (url.value = (e.target as HTMLInputElement).value)} /></label>
        <label>Password<input type="password" required autocomplete="current-password" value={pw.value} onInput={(e) => (pw.value = (e.target as HTMLInputElement).value)} /></label>
        {loginErr.value && <p class="err">{loginErr.value}</p>}
        <button class="pill big" disabled={busy.value}>{busy.value ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <button class="link" onClick={() => startSession({ mode: 'demo', serverUrl: '', token: '' })}>Try demo mode</button>
    </div>
  );
}
