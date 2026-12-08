import { computed } from '@preact/signals';
import { Cover } from './components';
import { shelfScroll } from './gestures';
import * as I from './icons';
import { home, liked, loading, player, playlists, session, tracks, trackById, view } from './store';
import type { Track } from './types';

const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

/** Distinct albums in the order their tracks appear. */
function albumsOf(list: Track[], max: number) {
  const seen = new Map<string, Track[]>();
  for (const t of list) { const a = seen.get(t.album); if (a) a.push(t); else seen.set(t.album, [t]); }
  return [...seen.entries()].slice(0, max);
}

const recentTracks = computed(() => (home.value?.recent ?? []).map((id) => trackById.value.get(id)).filter(Boolean) as Track[]);
const topTracks = computed(() => (home.value?.top ?? []).map((id) => trackById.value.get(id)).filter(Boolean) as Track[]);
const addedAlbums = computed(() => {
  const byAlbum = new Map<string, { list: Track[]; at: number }>();
  for (const t of tracks.value) {
    const e = byAlbum.get(t.album) ?? { list: [], at: 0 };
    e.list.push(t); e.at = Math.max(e.at, t.added ?? 0); byAlbum.set(t.album, e);
  }
  return [...byAlbum.entries()].sort((a, b) => b[1].at - a[1].at).slice(0, 14).map(([name, e]) => [name, e.list] as [string, Track[]]);
});
const jumpBack = computed(() => albumsOf(recentTracks.value, 14));

/** A rotating mix: favourites and what you play most, topped up with random songs. Different every time you open the app. */
function makeMix(): Track[] {
  const pool = new Map<string, Track>();
  for (const t of topTracks.value) pool.set(t.id, t);
  for (const id of liked.value) { const t = trackById.value.get(id); if (t) pool.set(t.id, t); }
  const rest = tracks.value.filter((t) => !pool.has(t.id)).sort(() => Math.random() - 0.5).slice(0, Math.max(0, 40 - pool.size));
  return [...pool.values(), ...rest].sort(() => Math.random() - 0.5).slice(0, 40);
}

function Shelf({ title, children }: { title: string; children: preact.ComponentChildren }) {
  return (
    <section class="shelf">
      <h2>{title}</h2>
      <div class="shelf-row" ref={shelfScroll}>{children}</div>
    </section>
  );
}
const AlbumCard = ({ name, list, i }: { name: string; list: Track[]; i: number }) => (
  <button class="card" style={{ '--i': i }} onClick={() => (view.value = { name: 'collection', kind: 'album', key: name })}>
    <Cover src={list.find((t) => t.cover)?.cover} />
    <div class="title">{name}</div>
    <div class="muted small">{list[0].artist}</div>
  </button>
);
const TrackCard = ({ t, list, i }: { t: Track; list: Track[]; i: number }) => (
  <button class="card" style={{ '--i': i }} onClick={() => player.playList(list, list.indexOf(t))}>
    <Cover src={t.cover} />
    <div class="title">{t.title}</div>
    <div class="muted small">{t.artist}</div>
  </button>
);

let mix: Track[] | null = null;
export function Home() {
  const all = tracks.value;
  const name = session.value?.user;
  if (!all.length && !loading.value) {
    return (
      <>
        <header class="pagehead"><h1>{greeting()}</h1><div class="grow" /><GearBtn /></header>
        <div class="empty">
          <h2>Welcome{name ? `, ${name}` : ''}</h2>
          <p class="muted">Add your first songs and they show up here.</p>
          <button class="pill" onClick={() => (view.value = { name: 'upload' } as never)}><I.Up size={18} /> Upload music</button>
        </div>
      </>
    );
  }
  if (!mix || (mix.length === 0 && all.length)) mix = makeMix();
  const quick: { label: string; cover?: string; go: () => void }[] = [];
  if (liked.value.size) quick.push({ label: 'Liked Songs', go: () => (view.value = { name: 'collection', kind: 'playlist', key: 'liked' }) });
  for (const [a, l] of jumpBack.value.slice(0, 6 - quick.length)) quick.push({ label: a, cover: l.find((t) => t.cover)?.cover, go: () => (view.value = { name: 'collection', kind: 'album', key: a }) });
  for (const p of playlists.value) if (quick.length < 6 && p.id !== 'liked' && p.trackIds.length) quick.push({ label: p.name, go: () => (view.value = { name: 'collection', kind: 'playlist', key: p.id }) });
  return (
    <>
      <header class="pagehead"><h1>{greeting()}</h1><div class="grow" /><GearBtn /></header>
      <div class="homeactions">
        <button class="pill" onClick={() => { player.shuffle.value = true; player.playList(all, Math.floor(Math.random() * all.length)); }}><I.Shuffle size={18} /> Shuffle all</button>
        <button class="pill ghost" onClick={() => { mix = makeMix(); player.shuffle.value = false; player.playList(mix, 0); }}><I.Play size={18} /> Play your mix</button>
      </div>
      {quick.length > 0 && (
        <div class="quick">
          {quick.map((q, i) => (
            <button class="qcard" style={{ '--i': i }} onClick={q.go}>
              {q.cover ? <img src={q.cover} alt="" loading="lazy" /> : <span class="qicon"><I.Heart size={22} /></span>}
              <b>{q.label}</b>
            </button>
          ))}
        </div>
      )}
      {jumpBack.value.length > 0 && <Shelf title="Jump back in">{jumpBack.value.map(([n, l], i) => <AlbumCard name={n} list={l} i={i} />)}</Shelf>}
      {recentTracks.value.length > 0 && <Shelf title="Recently played">{recentTracks.value.slice(0, 16).map((t, i) => <TrackCard t={t} list={recentTracks.value} i={i} />)}</Shelf>}
      <Shelf title="Recently added">{addedAlbums.value.map(([n, l], i) => <AlbumCard name={n} list={l} i={i} />)}</Shelf>
      {topTracks.value.length >= 4 && <Shelf title="Your top songs · last 30 days">{topTracks.value.slice(0, 16).map((t, i) => <TrackCard t={t} list={topTracks.value} i={i} />)}</Shelf>}
    </>
  );
}

const GearBtn = () => (
  <button class="icon gearbtn" aria-label="Settings" onClick={() => (view.value = { name: 'settings' })}><I.Gear size={24} /></button>
);
