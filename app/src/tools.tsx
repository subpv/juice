// Library tools: duplicate finder.
import { signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import * as I from './icons';
import { Cover } from './components';
import { askConfirm } from './dialog';
import { deleteTrack, refresh, showToast, tracks, view } from './store';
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
