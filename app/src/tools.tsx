import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import * as I from './icons';
import { Cover } from './components';
import { askConfirm } from './dialog';
import { account, deleteTrack, refresh, showToast, tracks, view } from './store';
import type { Track } from './types';

const norm = (s: string) => s.toLowerCase().replace(/[(\[].*?[)\]]/g, ' ').replace(/\b(feat|ft|official|video|audio|lyrics?|remaster(ed)?)\b.*/g, ' ').replace(/[^a-z0-9]+/g, '');
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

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

/** Pick a song and run the automatic lyrics recognition on it again. Songs with own text are protected by the server. */
export function AutoLyricsTool() {
  const [q, setQ] = useState('');
  const [src, setSrc] = useState<Record<string, string>>({});
  const [st, setSt] = useState<{ enabled: boolean; waiting: number; working: string | null } | null>(null);
  const [asked, setAsked] = useState<Set<string>>(new Set());
  useEffect(() => {
    let live = true;
    const load = () => { account().lyricsSources().then((x) => live && setSrc(x)).catch(() => {}); account().autoLyricsStatus().then((x) => { if (!live) return; setSt(x); if (!x.waiting) setAsked(new Set()); }).catch(() => {}); };
    load(); const t = setInterval(load, 8000);
    return () => { live = false; clearInterval(t); };
  }, []);
  const w = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = tracks.value.filter((t) => !t.audiobook && (!w.length || w.every((x) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(x)))).slice(0, 60);
  const label = (id: string) => (asked.has(id) ? 'Queued…' : !(id in src) ? 'No lyrics' : src[id] === 'auto' ? 'Automatic' : 'Own text');
  return (
    <>
      <button class="link back" onClick={() => (view.value = { name: 'settings' })}>‹ Settings</button>
      <header class="pagehead"><h1>Lyrics recognition</h1></header>
      <p class="muted small">Pick a song to let the server listen to it again. Songs with your own or downloaded lyrics are never replaced.{st?.enabled === false ? ' Automatic lyrics are off on this server.' : st ? ` ${st.waiting ? `${st.waiting} waiting${st.working ? ` · now: ${st.working}` : ''}` : 'Nothing waiting.'}` : ''}</p>
      <div class="row redorow"><button class="pill ghost" disabled={st?.enabled === false} onClick={async () => {
        if (!(await askConfirm({ title: 'Redo all automatic lyrics?', message: 'The server listens to every song with automatic lyrics again (this can take hours). The old text stays until the new one is ready. Your own lyrics are never changed.', ok: 'Start' }))) return;
        try { const r = await account().redoAutoLyrics(); showToast(`${r.queued} songs queued`); } catch (e) { showToast((e as Error).message); }
      }}>Redo all automatic lyrics</button></div>
      <input class="searchbox" type="search" placeholder="Find a song" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      <div class="tracks">
        {list.map((t) => (
          <div class="track toolrow">
            <Cover src={t.cover} />
            <div class="meta">
              <div class="title">{t.title}</div>
              <div class="muted small">{t.artist} · {label(t.id)}</div>
            </div>
            <button class="pill ghost" disabled={asked.has(t.id) || st?.enabled === false || (t.id in src && src[t.id] !== 'auto')} onClick={async () => {
              try { await account().recogniseLyrics(t.id); setAsked(new Set([...asked, t.id])); showToast('Queued – the lyrics appear in a few minutes'); }
              catch (e) { showToast((e as Error).message); }
            }}>{t.id in src && src[t.id] === 'auto' ? 'Run again' : 'Recognise'}</button>
          </div>
        ))}
        {!list.length && <p class="muted empty">No songs found.</p>}
      </div>
    </>
  );
}
