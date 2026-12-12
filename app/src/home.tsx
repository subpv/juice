import { computed } from '@preact/signals';
import { Cover, Img, playlistCovers } from './components';
import { shelfScroll } from './gestures';
import * as I from './icons';
import { wrappedOpen } from './wrapped';
import { home, isAlbum, liked, loading, offlineNow, player, playTapped, playlists, positions, session, tracks, trackById, view } from './store';
import { downloaded } from './offline';
import type { Track } from './types';
import { credits } from './util';

function albumsOf(list: Track[], max: number) {
  const seen = new Map<string, Track[]>();
  for (const t of list) { if (!isAlbum(t.album)) continue; const a = seen.get(t.album); if (a) a.push(t); else seen.set(t.album, [t]); }
  return [...seen.entries()].slice(0, max);
}

const recentTracks = computed(() => (home.value?.recent ?? []).map((id) => trackById.value.get(id)).filter(Boolean) as Track[]);
const topTracks = computed(() => (home.value?.top ?? []).map((id) => trackById.value.get(id)).filter(Boolean) as Track[]);
const addedAlbums = computed(() => {
  const byAlbum = new Map<string, { list: Track[]; at: number }>();
  for (const t of tracks.value) {
    if (!isAlbum(t.album)) continue;
    const e = byAlbum.get(t.album) ?? { list: [], at: 0 };
    e.list.push(t); e.at = Math.max(e.at, t.added ?? 0); byAlbum.set(t.album, e);
  }
  return [...byAlbum.entries()].sort((a, b) => b[1].at - a[1].at).slice(0, 14).map(([name, e]) => [name, e.list] as [string, Track[]]);
});
const continueList = computed(() => Object.entries(positions.value).sort((a, b) => b[1].at - a[1].at)
  .map(([id]) => trackById.value.get(id)).filter((t): t is Track => !!t?.audiobook).slice(0, 12));
const jumpBack = computed(() => albumsOf(recentTracks.value, 14));

function Shelf({ title, children }: { title: string; children: preact.ComponentChildren }) {
  return (
    <section class="shelf">
      <h2>{title}</h2>
      <div class="shelf-row" ref={shelfScroll}>{children}</div>
    </section>
  );
}
const AlbumCard = ({ name, list, i }: { name: string; list: Track[]; i: number }) => (
  <button class={'card' + (player.current.value?.album === name ? ' on' : '')} style={{ '--i': i }} onClick={() => (view.value = { name: 'collection', kind: 'album', key: name })}>
    <Cover src={list.find((t) => t.cover)?.cover} />
    <div class="title">{name}</div>
    <div class="muted small">{list[0].artist}</div>
  </button>
);
const TrackCard = ({ t, list, i }: { t: Track; list: Track[]; i: number }) => (
  <button class={'card' + (player.current.value?.id === t.id ? ' on' : '') + (offlineNow.value && !(t.id in downloaded.value) ? ' unavail' : '')} style={{ '--i': i }} onClick={() => playTapped(list, list.indexOf(t))}>
    <Cover src={t.cover} />
    <div class="title">{t.title}</div>
    <div class="muted small">{credits(t)}</div>
  </button>
);

export function Home() {
  const all = tracks.value;
  const name = session.value?.user;
  if (!all.length && !loading.value) {
    return (
      <>
        <header class="pagehead homehead"><div class="grow" /><GearBtn /></header>
        <div class="empty">
          <h2>Welcome{name ? `, ${name}` : ''}</h2>
          <p class="muted">Add your first songs and they show up here.</p>
          <button class="pill" onClick={() => (view.value = { name: 'upload' } as never)}><I.Up size={18} /> Upload music</button>
        </div>
      </>
    );
  }
  const quick: { label: string; cover?: string; covers?: string[]; on?: boolean; go: () => void }[] = [];
  const nowAlbum = player.current.value?.album;
  const nowSrc = player.source;
  if (liked.value.size) quick.push({ label: 'Liked Songs', go: () => (view.value = { name: 'collection', kind: 'playlist', key: 'liked' }) });
  for (const [a, l] of jumpBack.value.slice(0, 6 - quick.length)) quick.push({ label: a, on: a === nowAlbum, cover: l.find((t) => t.cover)?.cover, go: () => (view.value = { name: 'collection', kind: 'album', key: a }) });
  for (const p of playlists.value) if (quick.length < 6 && p.id !== 'liked' && p.trackIds.length) quick.push({ label: p.name, on: p.id === nowSrc, covers: playlistCovers(p), go: () => (view.value = { name: 'collection', kind: 'playlist', key: p.id }) });
  return (
    <>
      <div class="homeactions">
        <div class="grow" /><GearBtn />
      </div>
      {home.value?.wrapped && (
        <button class="wrapbanner" onClick={() => (wrappedOpen.value = true)}>
          <span class="wb-year">{home.value.wrapped}</span>
          <span class="wb-text"><b>Your Wrapped is here</b><span>See your year in music</span></span>
          <I.Play size={22} />
        </button>
      )}
      {quick.length > 0 && (
        <div class="quick">
          {quick.map((q, i) => (
            <button class={'qcard' + (q.on ? ' on' : '')} style={{ '--i': i }} onClick={q.go}>
              {q.covers && q.covers.length >= 4 ? <span class="qmosaic">{q.covers.map((c) => <Img src={c} />)}</span> : (q.cover ?? q.covers?.[0]) ? <Img src={q.cover ?? q.covers![0]} none={<span class="qicon"><I.Music size={22} /></span>} /> : <span class="qicon"><I.Heart size={22} /></span>}
              <b>{q.label}</b>
            </button>
          ))}
        </div>
      )}
      {continueList.value.length > 0 && <Shelf title="Continue listening">{continueList.value.map((t, i) => <TrackCard t={t} list={[t]} i={i} />)}</Shelf>}
      {jumpBack.value.length > 0 && <Shelf title="Jump back in">{jumpBack.value.map(([n, l], i) => <AlbumCard name={n} list={l} i={i} />)}</Shelf>}
      <Shelf title="Recently added">{addedAlbums.value.map(([n, l], i) => <AlbumCard name={n} list={l} i={i} />)}</Shelf>
      {topTracks.value.length >= 4 && <Shelf title="Your top songs · last 30 days">{topTracks.value.slice(0, 16).map((t, i) => <TrackCard t={t} list={topTracks.value} i={i} />)}</Shelf>}
    </>
  );
}

const GearBtn = () => (
  <button class="icon gearbtn" aria-label="Settings" onClick={() => (view.value = { name: 'settings' })}><I.Gear size={24} /></button>
);
