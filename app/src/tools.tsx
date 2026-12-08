// Library tools: duplicate finder and an Android Auto preview (what the car sees).
import { signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import * as I from './icons';
import { Cover } from './components';
import { askConfirm } from './dialog';
import { deleteTrack, player, refresh, showToast, tracks, view } from './store';
import { folderTracks, library } from './auto';
import type { Track } from './types';

const norm = (s: string) => s.toLowerCase().replace(/[(\[].*?[)\]]/g, ' ').replace(/\b(feat|ft|official|video|audio|lyrics?|remaster(ed)?)\b.*/g, ' ').replace(/[^a-z0-9]+/g, '');
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Same title + artist (ignoring "(Official Video)" and friends) and nearly the same length. */
function findDupes(list: Track[]): Track[][] {
  const by = new Map<string, Track[]>();
  for (const t of list) { const k = norm(t.title) + '|' + norm(t.artist); if (k.length > 3) (by.get(k) ?? by.set(k, []).get(k)!).push(t); }
  const out: Track[][] = [];
  for (const g of by.values()) {
    if (g.length < 2) continue;
    const base = g[0].duration;
    const same = g.filter((t) => Math.abs(t.duration - base) <= 4);
    if (same.length > 1) out.push(same);
  }
  return out;
}
const removed = signal<Set<string>>(new Set());

export function Dupes() {
  useEffect(() => { removed.value = new Set(); }, []);
  const groups = findDupes(tracks.value.filter((t) => !removed.value.has(t.id)));
  const best = (g: Track[]) => [...g].sort((a, b) => (b.cover ? 1 : 0) - (a.cover ? 1 : 0) || (b.rev ?? 0) - (a.rev ?? 0))[0];
  return (
    <>
      <button class="link back" onClick={() => (view.value = { name: 'settings' })}>‹ Settings</button>
      <header class="pagehead"><h1>Duplicate songs</h1></header>
      <p class="muted small">Songs with the same title and artist and almost the same length. Nothing is deleted unless you tap the bin and confirm.</p>
      {groups.length === 0 && <div class="empty"><p class="muted">No duplicates found.</p></div>}
      {groups.map((g) => (
        <div class="panel dupegroup">
          {g.map((t) => (
            <div class="track">
              <Cover src={t.cover} />
              <div class="meta">
                <div class="title">{t.title}{best(g).id === t.id && <span class="badge">keep</span>}</div>
                <div class="muted small">{t.artist} · {t.album} · {fmt(t.duration)}</div>
              </div>
              <button class="icon" aria-label="Delete this copy" onClick={async () => {
                if (!(await askConfirm({ title: 'Delete this copy?', message: `“${t.title}” (${t.album}) is removed from the server and from your playlists. This cannot be undone.`, ok: 'Delete', danger: true }))) return;
                if (await deleteTrack(t.id)) { removed.value = new Set([...removed.value, t.id]); showToast('Deleted'); refresh(); } else showToast('Could not delete');
              }}><I.Trash size={20} /></button>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

// ---- Android Auto preview: the same tree the car gets (Home / Playlists / Albums / Songs) ----
const path = signal<string[]>([]); // folder ids from the root
const TOP = [['home', 'Home'], ['pls', 'Playlists'], ['albs', 'Albums'], ['songs', 'Songs']] as const;

export function CarPreview() {
  const lib = library();
  const here = path.value[path.value.length - 1];
  type Row = { id: string; title: string; sub?: string; cover?: string | null; folder: boolean; play?: () => void };
  let rows: Row[] = [];
  let title = 'Juice';
  const songs = (list: { id: string; title: string; artist: string; cover: string | null }[], fid: string): Row[] =>
    list.map((t) => ({ id: t.id, title: t.title, sub: t.artist, cover: t.cover, folder: false, play: () => {
      const l = folderTracks(fid); const i = l.findIndex((x) => x.id === t.id);
      if (i >= 0) player.playList(l, i, fid.startsWith('p:') ? fid.slice(2) : null);
    } }));
  if (!here) rows = TOP.map(([id, t]) => ({ id, title: t, folder: true }));
  else {
    title = TOP.find(([id]) => id === here)?.[1] ?? [...lib.playlists, ...lib.albums].find((f) => f.id === here)?.name ?? 'Juice';
    if (here === 'home') rows = songs(lib.recent, 'home');
    else if (here === 'songs') rows = songs(lib.songs, 'songs');
    else if (here === 'pls') rows = lib.playlists.map((f) => ({ id: f.id, title: f.name, sub: f.sub, folder: true }));
    else if (here === 'albs') rows = lib.albums.map((f) => ({ id: f.id, title: f.name, sub: f.sub, cover: f.cover, folder: true }));
    else { const f = [...lib.playlists, ...lib.albums].find((x) => x.id === here); rows = f ? songs(f.tracks, f.id) : []; }
  }
  const t = player.current.value;
  return (
    <>
      <button class="link back" onClick={() => { path.value = []; view.value = { name: 'settings' }; }}>‹ Settings</button>
      <header class="pagehead"><h1>Android Auto preview</h1></header>
      <p class="muted small">This is the list your car shows, built from the same data. Real Android Auto may hide long lists while driving.</p>
      <div class="carscreen">
        <div class="carbar">
          {path.value.length > 0 && <button class="icon" aria-label="Back" onClick={() => (path.value = path.value.slice(0, -1))}><span style={{ display: 'inline-block', transform: 'rotate(90deg)' }}><I.Down size={22} /></span></button>}
          <b>{title}</b>
        </div>
        <div class="carlist">
          {rows.length === 0 && <p class="muted small" style={{ padding: '14px' }}>Nothing here yet.</p>}
          {rows.slice(0, 60).map((r) => (
            <button class="carrow" onClick={() => (r.folder ? (path.value = [...path.value, r.id]) : r.play?.())}>
              {r.cover ? <img src={r.cover} alt="" loading="lazy" /> : <span class="carico">{r.folder ? '▸' : '♪'}</span>}
              <span><b>{r.title}</b>{r.sub && <small>{r.sub}</small>}</span>
              {r.folder && <em>›</em>}
            </button>
          ))}
        </div>
        <div class="carnow">
          {t ? <><span><b>{t.title}</b><small>{t.artist}</small></span>
            <button class="icon" aria-label="Previous" onClick={() => player.prev()}><I.Prev size={24} /></button>
            <button class="icon" aria-label="Play or pause" onClick={() => player.toggle()}>{player.playing.value ? <I.Pause size={26} /> : <I.Play size={26} />}</button>
            <button class="icon" aria-label="Next" onClick={() => player.next()}><I.Next size={24} /></button></> : <span class="muted small">Nothing playing</span>}
        </div>
      </div>
    </>
  );
}
