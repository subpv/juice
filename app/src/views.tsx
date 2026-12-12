import { Cover, Img, PageHead, PlaylistCover, TrackList, playlistCovers, orderEditing } from './components';
import { buzz, dismissDown } from './gestures';
import * as I from './icons';
import {
  createPlaylist, deletePlaylist, rescanLibrary, error, offlineMode, liked, loading, playlists, player, query, refresh, renamePlaylist,
  session, startSession, tracks, trackById, view, logout, account, artistImg,
} from './store';
import { DEFAULT_SERVER, authConfig, login, register, ssoStartUrl, type AuthConfig, type Device } from './api';
import { computed, signal } from '@preact/signals';
declare const __APP_VERSION__: string;
import { readTags } from './tags';
import { checkForUpdate } from './update';
import { askConfirm, askForm, askText } from './dialog';
import { feedbackOpen, platform } from './feedback';
import { editing } from './edit';
import { transitionFor } from './fxui';
import { crossfadeSecs, levelling } from './store';
import { online, downloadMany, downloaded, downloading, fmtBytes, offlineSupported, removeAllDownloads, removeDownload, totalBytes } from './offline';
import { songCount, artistIndex, artistKey, byTrackNo, fmtLong, groupBy, parseFilename } from './util';
import { uploadTrack, showToast } from './store';
import { useEffect, useState } from 'preact/hooks';
import type { Track } from './types';

const PlayAll = ({ list, source }: { list: Track[]; source?: string }) => (
  <>
    <button class="pill" disabled={!list.length} onClick={() => player.playList(list, 0, source ?? null)}><I.Play size={18} /> Play</button>
    <button class="pill ghost" disabled={!list.length} onClick={() => { player.shuffle.value = true; player.playList(list, Math.floor(Math.random() * list.length), source ?? null); }}><I.Shuffle size={18} /> Shuffle</button>
  </>
);

// derived lists are computed once per library change, not on every render
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
type SongSort = 'title' | 'artist' | 'recent';
const songSort = signal<SongSort>((localStorage.getItem('juice.sort') as SongSort) || 'title');
const music = computed(() => tracks.value.filter((t) => !t.audiobook));
const hoerspiele = computed(() => tracks.value.filter((t) => t.audiobook));
const songKind = signal<'all' | 'normal' | 'live'>((localStorage.getItem('juice.kind') as 'all' | 'normal' | 'live') || 'all');
const hasLive = computed(() => music.value.some((t) => t.live));
const dlOnly = signal(localStorage.getItem('juice.dlonly') === '1');
const sortedSongs = computed(() => {
  const by = songSort.value, kind = hasLive.value ? songKind.value : 'all', dl = dlOnly.value ? downloaded.value : null;
  const l = music.value.filter((t) => (kind === 'all' || (kind === 'live') === !!t.live) && (!dl || t.id in dl));
  if (by === 'recent') return l.sort((a, b) => (b.added ?? 0) - (a.added ?? 0));
  if (by === 'artist') return l.sort((a, b) => collator.compare(a.artist, b.artist) || collator.compare(a.album, b.album) || byTrackNo(a, b));
  return l.sort((a, b) => collator.compare(a.title, b.title));
});
const albumGroups = computed(() => groupBy(music.value, 'album'));
const hoerGroups = computed(() => groupBy(hoerspiele.value, 'album'));
const artistList = computed(() => artistIndex(music.value));

export function Songs() {
  const list = sortedSongs.value;
  return (
    <>
      <PageHead title="Songs"><PlayAll list={list} /></PageHead>
      {list.length > 1 && (
        <div class="chips sorts" role="tablist" aria-label="Sort songs">
          {([['title', 'A–Z'], ['artist', 'Artist'], ['recent', 'Recently added']] as const).map(([k, label]) => (
            <button class={'chip' + (songSort.value === k ? ' on' : '')} onClick={() => { songSort.value = k; localStorage.setItem('juice.sort', k); }}>{label}</button>
          ))}
        </div>
      )}
      {(hasLive.value || offlineSupported) && (
        <div class="chips sorts" role="tablist" aria-label="Song filter">
          {hasLive.value && ([['all', 'All'], ['normal', 'Normal'], ['live', 'Live']] as const).map(([k, label]) => (
            <button class={'chip' + (songKind.value === k ? ' on' : '')} onClick={() => { songKind.value = k; localStorage.setItem('juice.kind', k); }}>{label}</button>
          ))}
          {offlineSupported && <button class={'chip dlchip' + (dlOnly.value ? ' on' : '')} aria-pressed={dlOnly.value} onClick={() => { dlOnly.value = !dlOnly.value; localStorage.setItem('juice.dlonly', dlOnly.value ? '1' : '0'); }}><I.Download size={16} /> Downloaded</button>}
        </div>
      )}
      {offlineMode.value && online.value && ( // phone offline: the banner at the top already says so
        <div class="offlinenote">
          <span class="offdot" aria-hidden="true" />
          <div><b>Offline mode</b><span class="muted small">Can’t reach your server right now. {Object.keys(downloaded.value).length ? 'Downloaded songs play as usual.' : 'Download songs to play them without a connection.'}</span></div>
          {!dlOnly.value && Object.keys(downloaded.value).length > 0 && <button class="link small" onClick={() => { dlOnly.value = true; localStorage.setItem('juice.dlonly', '1'); }}>Show downloaded</button>}
          <button class="link small" onClick={refresh}>Try again</button>
        </div>
      )}
      {error.value && <p class="err">{error.value} <button class="link" onClick={refresh}>Retry</button></p>}
      {dlOnly.value && !list.length && !loading.value && <p class="muted">No downloaded songs{songKind.value !== 'all' && hasLive.value ? ' here' : ''} yet. Open a song’s ⋮ menu or an album to download.</p>}
      {loading.value && !list.length ? <div class="tracks">{Array.from({ length: 8 }, (_, i) => <div class="track skeleton" style={{ animationDelay: `${i * 80}ms` }}><span /><i /><div class="meta"><b /><b /></div></div>)}</div> : list.length || error.value || hasLive.value || dlOnly.value ? <TrackList list={list} /> : (
        <div class="emptystate">
          <img src="/favicon.svg" alt="" width="72" height="72" />
          <h2>Your library is empty</h2>
          <p class="muted">Add your first songs and they show up here.</p>
          <button class="pill" onClick={() => (view.value = { name: 'upload' } as never)}><I.Up size={18} /> Upload music</button>
        </div>
      )}
    </>
  );
}

const GridSkeleton = () => (
  <div class="grid">{Array.from({ length: 8 }, (_, i) => <div class="card skeleton-card" style={{ animationDelay: `${i * 70}ms` }}><div class="cover" /><b /><b /></div>)}</div>
);

function Grid({ groups, kind }: { groups: [string, Track[]][]; kind: 'album' | 'artist' }) {
  if (!groups.length && loading.value) return <GridSkeleton />;
  if (!groups.length) return <p class="muted empty">Nothing here yet.</p>;
  return (
    <div class="grid">
      {groups.map(([name, list], i) => (
        <button class="card" style={{ '--i': Math.min(i, 12) }} onClick={() => (view.value = { name: 'collection', kind, key: name })}>
          <Cover src={list.find((t) => t.cover)?.cover} round={kind === 'artist'} />
          <div class="title">{name}</div>
          <div class="muted small">{kind === 'album' ? list[0].artist : songCount(list.length)}</div>
        </button>
      ))}
    </div>
  );
}
export const Albums = () => (<><PageHead title="Albums" /><Grid kind="album" groups={albumGroups.value} /></>);
export const Audiobooks = () => (
  <>
    <PageHead title="Audiobooks" />
    {!hoerGroups.value.length && !loading.value
      ? <p class="muted empty">No Audiobooks yet. Open an album, tap the pencil and tick “Audiobook”.</p>
      : <Grid kind="album" groups={hoerGroups.value} />}
  </>
);
/** Where "back" leads from an album / artist / playlist page. */
export const collectionBack = (v: { kind: string; key: string }) =>
  v.kind === 'playlist' ? 'playlists' : v.kind === 'album' ? (tracks.value.some((t) => t.album === v.key && t.audiobook) ? 'audiobooks' : 'albums') : 'artists';
export function Artists() {
  const list = artistList.value;
  return (
    <>
      <PageHead title="Artists" />
      {!list.length ? <p class="muted empty">Nothing here yet.</p> : (
        <div class="grid">
          {list.map((a) => (
            <button class="card" onClick={() => (view.value = { name: 'collection', kind: 'artist', key: a.key })}>
              <Cover src={artistImg(a.key) ?? a.tracks.find((t) => t.cover)?.cover} round />
              <div class="title">{a.name}</div>
              <div class="muted small">{songCount(a.tracks.length)}</div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export const plMenu = signal<string | null>(null);
/** Long-press / right-click menu of a playlist. Drawn by App (not inside the page), so it lies above the player bar. */
export function PlaylistMenu() {
  const p = playlists.value.find((x) => x.id === plMenu.value);
  if (!p) return null;
  const close = () => (plMenu.value = null);
  const grab = dismissDown('.sheet', close);
  return (
    <div class="scrim" onClick={() => { if (Date.now() - held > 700) close(); }}>
      <div class="sheet" onClick={(e) => e.stopPropagation()}>
        <div class="sheethead" {...grab}><span class="grabber" aria-hidden="true" /><h3>{p.name}</h3></div>
        <button class="row-btn" onClick={() => { close(); editing.value = { kind: 'artist', tracks: [], key: 'pl:' + p.id, name: p.name }; }}>Change picture</button>
        <button class="row-btn" onClick={async () => { close(); const n = await askText({ title: 'Rename playlist', value: p.name, ok: 'Save' }); if (n) renamePlaylist(p.id, n); }}>Rename</button>
        <button class="row-btn danger" onClick={async () => { close(); if (await askConfirm({ title: `Delete “${p.name}”?`, message: 'The playlist is removed. The songs stay in your library.', ok: 'Delete', danger: true })) deletePlaylist(p.id); }}>Delete playlist</button>
      </div>
    </div>
  );
}
const holdMenu = (id: string) => {
  let t = 0, x = 0, y = 0;
  const stop = () => clearTimeout(t);
  return {
    onPointerDown: (e: PointerEvent) => { x = e.clientX; y = e.clientY; stop(); t = window.setTimeout(() => { buzz(15); plMenu.value = id; held = Date.now(); }, 480); },
    onPointerMove: (e: PointerEvent) => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) stop(); },
    onPointerUp: stop, onPointerCancel: stop,
    onContextMenu: (e: Event) => { e.preventDefault(); stop(); if (Date.now() - held > 600) { buzz(15); plMenu.value = id; held = Date.now(); } },
  };
};
let held = 0;

export function Playlists() {
  return (
    <>
      <PageHead title="Playlists">
        <button class="pill" onClick={async () => { const n = await askText({ title: 'New playlist', placeholder: 'Give it a name', ok: 'Create' }); if (n) createPlaylist(n); }}><I.Plus size={18} /> New</button>
      </PageHead>
      <div class="grid">
        {playlists.value.map((p) => (
          <button class="card" {...(p.id !== 'liked' ? holdMenu(p.id) : {})} onClick={() => { if (Date.now() - held < 600) return; view.value = { name: 'collection', kind: 'playlist', key: p.id }; }}>
            <PlaylistCover p={p} />
            <div class="title">{p.name}</div>
            <div class="muted small">{songCount(p.trackIds.length)}</div>
          </button>
        ))}
      </div>
    </>
  );
}

export function Collection() {
  const v = view.value;
  useEffect(() => () => { orderEditing.value = null; }, [v.name === 'collection' ? v.key : '']);
  if (v.name !== 'collection') return null;
  let title = v.key, list: Track[] = [], pl;
  if (v.kind === 'playlist') {
    pl = playlists.value.find((p) => p.id === v.key);
    title = pl?.name ?? 'Playlist';
    list = (pl?.trackIds ?? []).map((id) => trackById.value.get(id)).filter(Boolean) as Track[];
  } else {
    const k = v.kind;
    const art = k === 'artist' ? artistList.value.find((a) => a.key === v.key) : undefined;
    if (art) title = art.name;
    list = (k === 'artist' ? art?.tracks ?? [] : tracks.value.filter((t) => t.album === v.key)).sort(v.kind === 'album' ? byTrackNo : (a, b) => a.album.localeCompare(b.album) || byTrackNo(a, b));
  }
  const back = collectionBack(v);
  const total = list.reduce((n, t) => n + (t.duration || 0), 0);
  const first = list[0];
  const meta = v.kind === 'album'
    ? [first?.artist, (first?.date ?? first?.year)?.toString().slice(0, 4), first?.genre].filter(Boolean)
    : v.kind === 'artist' ? [`${new Set(list.map((t) => t.album)).size} albums`] : [];
  meta.push(`${list.length} song${list.length === 1 ? '' : 's'}`, fmtLong(total));
  const covers = [...new Set(list.map((t) => t.cover).filter(Boolean))] as string[];
  return (
    <>
      <button class="link back" onClick={() => (view.value = { name: back } as never)}>‹ {back === 'audiobooks' ? 'Audiobooks' : back[0].toUpperCase() + back.slice(1)}</button>
      <section class="hero">
        <div class={'herocover' + (v.kind === 'artist' ? ' round' : '')}>
          {v.kind === 'playlist' && pl
            ? (() => { const pc = playlistCovers(pl); return pc.length === 4 ? <div class="mosaic">{pc.map((c) => <Img src={c} lazy={false} />)}</div> : <Cover src={pc[0]} />; })()
            : <Cover src={(v.kind === 'artist' ? artistImg(v.key) : undefined) ?? covers[0]} round={v.kind === 'artist'} />}
        </div>
        <div class="herotext">
          <span class="kicker">{v.kind === 'playlist' ? (pl?.id === 'liked' ? 'Your likes' : 'Playlist') : v.kind === 'album' ? 'Album' : 'Artist'}</span>
          <h1>{title}</h1>
          <span class="muted small">{meta.join(' · ')}</span>
          <div class="row"><PlayAll list={list} source={pl?.id} />{offlineSupported && list.length > 0 && <DownloadAll list={list} />}{pl && (
            <button class={'iconbtn' + (pl.transition ? ' done' : '')} aria-label="Transitions" title="DJ transitions" onClick={() => (transitionFor.value = pl!.id)}><I.Wave size={20} /></button>
          )}{pl && list.length > 1 && (
            <button class={'iconbtn' + (orderEditing.value === pl.id ? ' done' : '')} aria-label={orderEditing.value === pl.id ? 'Done editing' : 'Edit order'} title={orderEditing.value === pl.id ? 'Done' : 'Edit order and remove songs'} onClick={() => (orderEditing.value = orderEditing.value === pl!.id ? null : pl!.id)}>{orderEditing.value === pl.id ? <I.Check size={20} /> : <I.Pencil size={20} />}</button>
          )}{v.kind === 'artist' && list.length > 0 && (
            <button class="iconbtn" aria-label="Change artist picture" title="Change artist picture" onClick={() => (editing.value = { kind: 'artist', tracks: list, key: v.key, name: title })}><I.Pencil size={20} /></button>
          )}{v.kind === 'album' && list.length > 0 && (
            <button class="iconbtn" aria-label="Edit album and cover" title="Edit album and cover" onClick={() => (editing.value = { kind: 'album', tracks: list })}><I.Pencil size={20} /></button>
          )}</div>
        </div>
      </section>
      <TrackList list={list} playlistId={pl?.id} trackNos={v.kind !== 'playlist'} />
    </>
  );
}

export function SearchView() {
  const fold = (x: string) => x.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = fold(query.value.trim());
  const words = q.split(/\s+/).filter(Boolean);
  const hits = q ? tracks.value.filter((t) => { const h = fold(`${t.title} ${t.artist} ${(t.artists ?? []).join(' ')} ${(t.producers ?? []).join(' ')} ${t.album}`); return words.every((w) => h.includes(w)); }) : [];
  return (
    <>
      <PageHead title="Search" />
      <input class="searchbox" type="search" placeholder="Songs, artists, albums" autofocus value={query.value}
        onInput={(e) => (query.value = (e.target as HTMLInputElement).value)} />
      {q ? (hits.length ? <TrackList list={hits} /> : <p class="muted empty">No results for “{query.value}”.</p>) : null}
    </>
  );
}

const bulk = signal<{ done: number; total: number } | null>(null);
function DownloadAll({ list }: { list: Track[] }) {
  const have = list.filter((t) => t.id in downloaded.value).length;
  const all = have === list.length;
  const b = bulk.value;
  const label = b ? `Downloading ${b.done} of ${b.total}` : all ? 'Downloaded – tap to remove' : have ? `Download the rest (${list.length - have})` : 'Download for offline';
  return (
    <button class={'iconbtn' + (all ? ' done' : '') + (b ? ' busy' : '')} aria-label={label} title={label} disabled={!!b} style={b ? { '--p': `${Math.round((b.done / b.total) * 100)}%` } : undefined}
      onClick={async () => {
        if (all) { for (const t of list) await removeDownload(t.id); showToast('Downloads removed'); return; }
        bulk.value = { done: 0, total: list.length - have };
        const r = await downloadMany(list, (done, total) => (bulk.value = { done, total }));
        bulk.value = null;
        showToast(r.failed ? `Saved ${r.count}, ${r.failed} failed` : `Saved ${r.count} song${r.count === 1 ? '' : 's'} for offline`);
      }}>
      {b ? <span class="ring" /> : all ? <I.Check size={22} /> : <I.Download size={22} />}
    </button>
  );
}

const upd = signal('');
const devices = signal<Device[] | null>(null);
const loadDevices = () => account().listDevices().then((d) => (devices.value = d)).catch(() => (devices.value = []));
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60e3); return m < 2 ? 'now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

async function changePassword() {
  const form = await askForm({
    title: 'Change password', ok: 'Change',
    fields: [
      { key: 'current', label: 'Current password', type: 'password', required: true },
      { key: 'next', label: 'New password (8+ characters)', type: 'password', required: true },
      { key: 'again', label: 'New password again', type: 'password', required: true },
    ],
    validate: (v) => (v.next.length < 8 ? 'At least 8 characters' : v.next !== v.again ? 'The two new passwords differ' : null),
  });
  if (!form) return;
  try { await account().changePassword(form.current, form.next); showToast('Password changed'); loadDevices(); }
  catch (e) { showToast((e as Error).message); }
}
function Devices() {
  useEffect(() => { loadDevices(); if (session.value) authConfig(session.value.serverUrl).then((c) => { authCfg.value = c; }); }, []);
  const list = devices.value;
  return (
    <div class="panel">
      <b>Signed-in devices</b>
      {!list && <span class="muted small">Loading…</span>}
      {list?.map((d) => (
        <div class="devrow" key={d.id}>
          <div><b>{d.device}{d.current && <span class="chip-this"> · this device</span>}</b>
            <span class="muted small">{d.current ? 'Active now' : `Last used ${ago(d.seen)}`}{d.ip ? ` · ${d.ip}` : ''}</span></div>
          {!d.current && <button class="link danger" onClick={async () => { await account().signOutDevice(d.id).catch(() => {}); loadDevices(); }}>Sign out</button>}
        </div>
      ))}
      <div class="row">
        {!authCfg.value?.oidc && <button class="pill ghost" onClick={changePassword}>Change password</button>}
        {(list?.length ?? 0) > 1 && <button class="pill ghost danger" onClick={async () => {
          if (await askConfirm({ title: 'Sign out everywhere else?', message: 'Every other phone and computer will have to sign in again.', ok: 'Sign out', danger: true })) { await account().signOutOthers().catch(() => {}); loadDevices(); showToast('Signed out everywhere else'); }
        }}>Sign out everywhere else</button>}
      </div>
    </div>
  );
}
function AutoLyrics() {
  const [st, setSt] = useState<{ enabled: boolean; waiting: number; working: string | null } | null>(null);
  useEffect(() => { let live = true; const load = () => account().autoLyricsStatus().then((x) => live && setSt(x)).catch(() => {}); load(); const t = setInterval(load, 15000); return () => { live = false; clearInterval(t); }; }, []);
  if (!st?.enabled) return null;
  return <div><span class="muted">Auto lyrics</span> {st.waiting ? `${st.waiting} song${st.waiting === 1 ? '' : 's'} waiting${st.working ? ` · now: ${st.working}` : ''}` : 'all songs done'}</div>;
}
export function Settings() {
  const s = session.value!;
  return (
    <>
      <PageHead title="Settings" />
      <div class="panel">
        <b>Help make Juice better</b>
        <span class="muted small">Found a bug or have an idea? It goes straight to the developer.</span>
        <div class="row"><button class="pill" onClick={() => (feedbackOpen.value = true)}><I.Chat size={18} /> Send feedback</button></div>
      </div>
      <div class="panel">
        <div><span class="muted">Server</span> {s.serverUrl}</div>
        {s.user && <div><span class="muted">User</span> {s.user}</div>}
        {upd.value && upd.value !== '…' && <div class="ok">{upd.value}</div>}
        <div><span class="muted">Library</span> {songCount(tracks.value.length)} · {liked.value.size} liked</div>
        <AutoLyrics />
        <div class="row">
          <button class="pill ghost" onClick={rescanLibrary}>Refresh library</button>
          {(platform() === 'android' || platform() === 'desktop') && (
            <button class="pill ghost" disabled={upd.value === '…'} onClick={async () => {
              upd.value = '…';
              const r = await checkForUpdate(true);
              upd.value = r === 'latest' ? 'You’re up to date' : r === 'newer' ? (platform() === 'desktop' ? 'Updating…' : 'Update ready — see the top of the screen') : r === 'error' ? 'Could not check' : '';
              setTimeout(() => (upd.value = ''), 4000);
            }}>{upd.value === '…' ? 'Checking…' : 'Check for updates'}</button>
          )}
          <button class="pill danger" onClick={logout}>Sign out</button>
        </div>
      </div>
      <div class="panel">
        <b>Playback</b>
        <div class="setrow">
          <div><span>Even out volume</span><span class="muted small">Quiets very loud songs so you don’t have to touch the volume.</span></div>
          <button class={'switch' + (player.normalize.value ? ' on' : '')} role="switch" aria-checked={player.normalize.value} aria-label="Even out volume" onClick={() => (player.normalize.value = !player.normalize.value)}><i /></button>
        </div>
        {player.normalize.value && (
          <div class="setcol">
            <span>How much <span class="muted small">· loud songs stay a little louder with Gentle</span></span>
            <div class="chips">
              {([['gentle', 'Gentle'], ['balanced', 'Balanced'], ['full', 'Full']] as const).map(([k, label]) => (
                <button class={'chip' + (levelling.value === k ? ' on' : '')} onClick={() => (levelling.value = k)}>{label}</button>
              ))}
            </div>
          </div>
        )}
        <div class="setcol">
          <span>Crossfade</span>
          <div class="chips">
            {([[0, 'Off'], [3, '3 s'], [6, '6 s'], [10, '10 s']] as const).map(([n, label]) => (
              <button class={'chip' + (crossfadeSecs.value === n ? ' on' : '')} onClick={() => (crossfadeSecs.value = n)}>{label}</button>
            ))}
          </div>
        </div>
      </div>
      {offlineSupported && (
        <div class="panel">
          <b>Downloads</b>
          <span class="muted small">{Object.keys(downloaded.value).length} song{Object.keys(downloaded.value).length === 1 ? '' : 's'} · {fmtBytes(totalBytes())} on this device{Object.keys(downloading.value).length ? ' · downloading…' : ''}. Open a song’s ⋮ menu or an album to download.</span>
          {Object.keys(downloaded.value).length > 0 && (
            <div class="row"><button class="pill ghost danger" onClick={async () => { if (await askConfirm({ title: 'Remove all downloads?', message: 'The songs stay on your server – you just can’t play them offline until you download them again.', ok: 'Remove', danger: true })) { await removeAllDownloads(); showToast('Downloads removed'); } }}>Remove all downloads</button></div>
          )}
        </div>
      )}
      <Devices />
      <div class="panel">
        <b>Library tools</b>
        <div class="row">
          <button class="pill ghost" onClick={() => (view.value = { name: 'dupes' })}>Find duplicate songs</button>
          <button class="pill ghost" onClick={() => (view.value = { name: 'autolyrics' })}>Lyrics recognition</button>
        </div>
      </div>
      <p class="muted small">Juice {__APP_VERSION__} · {platform()}{(window as any).__juiceOffline ? ` · offline copy (${(window as any).__juiceOffline})` : ''}</p>
    </>
  );
}

const showPw = signal(false);
const busy = signal(false), loginErr = signal(''), url = signal(''), pw = signal(''), user = signal(''), invite = signal(''), signup = signal(false);
// opened from the server's own page (browser, desktop app): leaving the address empty means "this server"; the Android app has to be told once
const SAME_ORIGIN = DEFAULT_SERVER === location.origin;
const authCfg = signal<AuthConfig | null>(null);
const isNative = () => !!(window as any).Capacitor?.isNativePlatform?.();
export function Login() {
  const server = () => url.value.trim().replace(/\/+$/, '') || (SAME_ORIGIN ? DEFAULT_SERVER : '');
  // ask the server how people sign in (single sign-on or password); on the Android app that is possible once an address is typed
  useEffect(() => {
    const s = server();
    if (!/^https?:\/\/.+\..+|^https?:\/\/localhost/.test(s)) { authCfg.value = null; return; }
    let live = true;
    const t = setTimeout(() => authConfig(s).then((c) => { if (live) authCfg.value = c; }), 400);
    return () => { live = false; clearTimeout(t); };
  }, [url.value]);
  const sso = async () => {
    const s = server();
    if (!s) { loginErr.value = 'Enter the server address first'; return; }
    loginErr.value = '';
    if (isNative()) {
      localStorage.setItem('juice.ssoServer', s);
      const { Browser } = await import('@capacitor/browser');
      await Browser.open({ url: ssoStartUrl(s, true) });
    } else location.href = ssoStartUrl(s, false);
  };
  const submit = async (e: Event) => {
    e.preventDefault();
    busy.value = true; loginErr.value = '';
    const s = server();
    try { startSession(signup.value ? await register(s, user.value.trim(), pw.value, invite.value) : await login(s, user.value.trim(), pw.value)); }
    catch (err) { loginErr.value = (err as Error).message === 'Failed to fetch' ? 'Cannot reach server' : (err as Error).message; }
    finally { busy.value = false; }
  };
  const single = authCfg.value?.oidc;
  return (
    <div class="login">
      <img src="/favicon.svg" alt="" width="96" height="96" />
      <h1>Juice</h1>
      <p class="muted">Your music, your server.</p>
      <form onSubmit={single ? (e) => { e.preventDefault(); sso(); } : submit}>
        {!(single && SAME_ORIGIN) && <label>Server<input type="url" required={!SAME_ORIGIN} placeholder={SAME_ORIGIN ? location.host : 'https://your-server'} autocapitalize="none" value={url.value} onInput={(e) => (url.value = (e.target as HTMLInputElement).value)} /></label>}
        {single ? (
          <button class="pill big" disabled={busy.value}>{busy.value ? 'Signing you in…' : `Sign in with ${authCfg.value!.name}`}</button>
        ) : (
          <>
            <label>Username<input required autocomplete="username" autocapitalize="none" value={user.value} onInput={(e) => (user.value = (e.target as HTMLInputElement).value)} /></label>
            <label>Password<input type={showPw.value ? 'text' : 'password'} required autocomplete={signup.value ? 'new-password' : 'current-password'} minLength={signup.value ? 8 : undefined} value={pw.value} onInput={(e) => (pw.value = (e.target as HTMLInputElement).value)} />
              <button type="button" class="link small showpw" onClick={() => (showPw.value = !showPw.value)}>{showPw.value ? 'Hide password' : 'Show password'}</button></label>
            {signup.value && <label>Invite code<input required autocomplete="off" autocapitalize="none" value={invite.value} onInput={(e) => (invite.value = (e.target as HTMLInputElement).value)} /></label>}
          </>
        )}
        {loginErr.value && <p class="err">{loginErr.value}</p>}
        {!single && <button class="pill big" disabled={busy.value}>{busy.value ? 'Please wait…' : signup.value ? 'Create account' : 'Sign in'}</button>}
      </form>
      {!single && <button class="link" onClick={() => { signup.value = !signup.value; loginErr.value = ''; }}>{signup.value ? 'I already have an account' : 'Create account with invite code'}</button>}
    </div>
  );
}

interface Item {
  id: number; file: File; title: string; artist: string; artists: string[]; producers: string[]; album: string;
  year?: number; date?: string; genre?: string; trackNo?: number; discNo?: number; cover?: string; reading?: boolean; live?: boolean; liveKind?: string;
  state: 'ready' | 'uploading' | 'done' | 'error'; progress: number; msg?: string;
}
let seq = 0;
const AUDIO = /\.(mp3|flac|m4a|aac|ogg|oga|opus|wav|wma|aiff?)$/i;

export function Upload() {
  const v = view.value;
  const preset = v.name === 'upload' ? v.artist ?? '' : '';
  const [items, setItems] = useState<Item[]>([]);
  const [drag, setDrag] = useState(false);
  const known = artistIndex(tracks.value);
  const canonical = (n: string) => known.find((a) => a.key === artistKey(n))?.name;

  const patch = (id: number, p: Partial<Item>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const add = (files: FileList | File[]) => {
    const all = [...files];
    const ok = all.filter((f) => f.type.startsWith('audio/') || AUDIO.test(f.name));
    if (ok.length < all.length) showToast('Skipped files that are not audio');
    const fresh = ok.map<Item>((file) => {
      const g = parseFilename(file.name);
      return { id: ++seq, file, title: g.title, artist: preset || g.artist, artists: [], producers: [], album: '', state: 'ready', progress: 0, reading: true };
    });
    setItems((xs) => [...xs, ...fresh]);
    fresh.forEach(async (it) => {
      const t = await readTags(it.file);
      const artist = preset || t.artist;
      patch(it.id, {
        reading: false, title: t.title, artist: canonical(artist) ?? artist, artists: t.artists, producers: t.producers,
        album: t.album, year: t.year, date: t.date, genre: t.genre, trackNo: t.trackNo, discNo: t.discNo, cover: t.cover,
        ...(/[(\[-]\s*live\b|\blive (?:at|from|in|on)\b|festival/i.test(`${t.title} ${it.file.name}`) ? { live: true, liveKind: 'official' } : { live: false }),
      });
    });
  };
  const send = async (it: Item) => {
    patch(it.id, { state: 'uploading', progress: 0, msg: undefined });
    try {
      const artist = canonical(it.artist) ?? it.artist.trim();
      const artists = (it.artists.length ? it.artists : [artist]).map((n) => canonical(n) ?? n);
      artists[0] = artist;
      await uploadTrack(it.file, {
        title: it.title.trim(), artist, artists, producers: it.producers, album: it.album.trim() || 'Singles',
        year: it.year, date: it.date, genre: it.genre, trackNo: it.trackNo, discNo: it.discNo, live: !!it.live, liveKind: it.liveKind,
      }, (f) => patch(it.id, { progress: f }));
      patch(it.id, { state: 'done', progress: 1, artist });
    } catch (e) {
      patch(it.id, { state: 'error', msg: (e as Error).message });
    }
  };
  const sendAll = async () => { for (const it of items) if ((it.state === 'ready' || it.state === 'error') && !it.reading) await send(it); };
  const pending = items.filter((i) => (i.state === 'ready' || i.state === 'error') && !i.reading).length;

  return (
    <>
      <PageHead title="Upload">{pending > 0 && <button class="pill" onClick={sendAll}>Upload {pending}</button>}</PageHead>
      <label class={'drop' + (drag ? ' over' : '')}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); e.dataTransfer && add(e.dataTransfer.files); }}>
        <I.Plus size={28} />
        <b>Drop audio files here or tap to choose</b>
        <span class="muted small">MP3, FLAC, M4A, OGG, WAV… · artist &amp; title are read from the file tags, or from “Artist - Title.mp3”</span>
        <input type="file" accept="audio/*,.flac,.m4a,.opus" multiple hidden onChange={(e) => { add((e.target as HTMLInputElement).files!); (e.target as HTMLInputElement).value = ''; }} />
      </label>
      <datalist id="artists">{known.map((a) => <option value={a.name} />)}</datalist>
      <div class="uploads">
        {items.map((it) => {
          const match = canonical(it.artist);
          const locked = it.state === 'uploading' || it.state === 'done';
          return (
            <div class={'up ' + it.state} key={it.id}>
              <div class="upmain">
                <Cover src={it.cover} size={64} />
                <div class="grow">
              <div class="fields">
                <input placeholder="Title" value={it.title} disabled={locked} onInput={(e) => patch(it.id, { title: (e.target as HTMLInputElement).value })} />
                <input placeholder="Artist" list="artists" value={it.artist} disabled={locked} onInput={(e) => patch(it.id, { artist: (e.target as HTMLInputElement).value })} />
                <input placeholder="Album (optional)" value={it.album} disabled={locked} onInput={(e) => patch(it.id, { album: (e.target as HTMLInputElement).value })} />
              </div>
              <div class="fields mini">
                <input placeholder="Release date" value={it.date ?? ''} disabled={locked} onInput={(e) => { const d = (e.target as HTMLInputElement).value; patch(it.id, { date: d, year: parseInt(d) || undefined }); }} />
                <input placeholder="Genre" value={it.genre ?? ''} disabled={locked} onInput={(e) => patch(it.id, { genre: (e.target as HTMLInputElement).value })} />
                <input placeholder="Track #" inputMode="numeric" value={it.trackNo ?? ''} disabled={locked} onInput={(e) => patch(it.id, { trackNo: parseInt((e.target as HTMLInputElement).value) || undefined })} />
              </div>
              <label class="check"><input type="checkbox" checked={!!it.live} disabled={locked} onChange={(e) => { const on = (e.target as HTMLInputElement).checked; patch(it.id, { live: on, liveKind: on ? it.liveKind || 'official' : '' }); }} /> Live version</label>
              {it.live && <label>Recording <select value={it.liveKind || 'official'} disabled={locked} onChange={(e) => patch(it.id, { liveKind: (e.target as HTMLSelectElement).value })}><option value="official">Official recording</option><option value="crowd">Crowd recording</option></select></label>}
                </div>
              </div>
              <div class="small status">
                {it.state === 'done' ? <span class="ok">✓ Added</span>
                  : it.state === 'error' ? <span class="err">{it.msg}</span>
                  : it.reading ? <span class="muted">Reading tags…</span>
                  : match ? <span class="ok">Existing artist: {match}</span>
                  : it.artist.trim() ? <span class="muted">New artist “{it.artist.trim()}” will be created</span>
                  : <span class="muted">Artist will be read from the file</span>}
                {it.artists.length > 1 && <span class="muted"> · feat. {it.artists.slice(1).join(', ')}</span>}
                {it.producers.length > 0 && <span class="muted"> · prod. {it.producers.join(' x ')}</span>}
                <span class="muted"> · {it.file.name}</span>
              </div>
              {it.state === 'uploading' && <div class="bar"><i style={{ width: `${it.progress * 100}%` }} /></div>}
              <div class="row">
                {(it.state === 'ready' || it.state === 'error') && <button class="pill small" disabled={!it.title.trim() || it.reading} onClick={() => send(it)}>{it.state === 'error' ? 'Retry' : 'Upload'}</button>}
                {it.state !== 'uploading' && <button class="link small" onClick={() => setItems((xs) => xs.filter((x) => x.id !== it.id))}>{it.state === 'done' ? 'Clear' : 'Remove'}</button>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
