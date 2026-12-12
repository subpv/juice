import { signal } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import * as I from './icons';
import {
  addToPlaylist, artistImg, deleteTrack, refresh, trackById, createPlaylist, liked, movePlaylistTrack, player, playlists, removeFromPlaylist, showToast, toggleLike, view,
  positions, offlineNow, playTapped, isAlbum,
} from './store';
import type { Track } from './types';
import { queueOpen } from './queue';
import { effect } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { fmt, credits } from './util';
import { askForm, askText } from './dialog';
import { download, downloaded, downloading, removeDownload } from './offline';
import { cachedImg, peekImg, rememberImg } from './imgcache';
import { LyricsPane, editing, lyricsEditing, lyricsOn } from './edit';
import { buzz, dismissDown, gesture, justSwiped, swiped } from './gestures';

/** The picture at src; when the server can't be reached, the copy saved on this device (imgcache.ts). Null when there is neither. */
function useImg(src?: string): string | undefined {
  const [alt, setAlt] = useState<{ for?: string; url: string | null }>({ url: null });
  const mine = alt.for === src ? alt.url : undefined; // undefined = still asking, null = no saved copy
  const offline = offlineNow.value;
  useEffect(() => {
    if (src && offline && !peekImg(src)) cachedImg(src).then((url) => setAlt({ for: src, url }));
  }, [src, offline]);
  if (!src) return undefined;
  const saved = peekImg(src);
  if (saved) return saved;
  if (offline) return mine ?? undefined;
  return mine === null ? undefined : src;
}
/** An <img> that falls back to the saved copy (or hides) when its picture can't be loaded. */
export function Img({ src, class: cls, onLoad, lazy = true, none = null }: { src?: string; class?: string; onLoad?: (el: HTMLImageElement) => void; lazy?: boolean; none?: ComponentChildren }) {
  const [failed, setFailed] = useState<string | null>(null);
  const [alt, setAlt] = useState<{ for?: string; url: string | null }>({ url: null });
  const shown = useImg(src);
  const fallback = alt.for === src ? alt.url : undefined;
  const url = failed === src ? fallback ?? undefined : shown;
  if (!url) return <>{none}</>;
  return <img src={url} class={cls} alt="" loading={lazy ? 'lazy' : undefined} decoding="async" draggable={false}
    ref={(el) => { if (el?.complete && el.naturalWidth) onLoad?.(el); }}
    onLoad={(e) => { onLoad?.(e.currentTarget as HTMLImageElement); if (src && url === src) rememberImg(src); }}
    onError={() => { if (!src || failed === src) return; setFailed(src); cachedImg(src).then((u) => setAlt({ for: src, url: u })); }} />;
}
const fadeIn = (el: HTMLImageElement) => el.classList.add('in');
export const Cover = ({ src, size, round }: { src?: string; size?: number; round?: boolean }) => (
  <div class={'cover' + (round ? ' round' : '')} style={size ? { width: size, height: size } : undefined}>
    <Img src={src} onLoad={fadeIn} none={<I.Music size={Math.round((size ?? 48) / 2.2)} />} />
  </div>
);

export function playlistCovers(p: { id: string; trackIds: string[] }): string[] {
  const own = artistImg('pl:' + p.id);
  if (own) return [own];
  const seen: string[] = [];
  for (const id of p.trackIds) {
    const cv = trackById.value.get(id)?.cover;
    if (cv && !seen.includes(cv)) seen.push(cv);
    if (seen.length === 4) return seen;
  }
  return seen.slice(0, 1);
}
export const PlaylistCover = ({ p, round }: { p: { id: string; trackIds: string[] }; round?: boolean }) => {
  const cv = playlistCovers(p);
  return cv.length === 4
    ? <div class="cover"><div class="mosaic">{cv.map((c) => <Img src={c} />)}</div></div>
    : <Cover src={cv[0]} round={round} />;
};

export const sheetTrack = signal<Track | null>(null);
export const orderEditing = signal<string | null>(null);
export function Sheet() {
  const t = sheetTrack.value;
  if (!t) return null;
  const close = () => (sheetTrack.value = null);
  const grab = dismissDown('.sheet', close);
  return (
    <div class="scrim" onClick={close}>
      <div class="sheet" onClick={(e) => e.stopPropagation()}>
        <div class="sheethead" {...grab}><span class="grabber" aria-hidden="true" /><h3>{t.title}</h3></div>
        <button class="row-btn" onClick={() => { player.playNext(t); close(); }}>Play next</button>
        <button class="row-btn" onClick={() => { player.addToQueue(t); close(); }}>Add to queue</button>
        <button class="row-btn" onClick={() => {
          close();
          if (t.id in downloaded.value) { removeDownload(t.id); showToast('Download removed'); }
          else download(t).then(() => showToast('Saved for offline')).catch((e) => showToast(e.message === 'Failed to fetch' ? 'No connection' : e.message));
        }}>{t.id in downloaded.value ? 'Remove download' : 'Download for offline'}</button>
        <button class="row-btn" onClick={() => { close(); editing.value = { kind: 'track', tracks: [t] }; }}>Edit details</button>
        <button class="row-btn" onClick={() => { close(); lyricsEditing.value = t; }}>Lyrics</button>
        <div class="muted small">Add to playlist</div>
        {playlists.value.filter((p) => p.id !== 'liked').map((p) => (
          <button class="row-btn" onClick={() => { addToPlaylist(p.id, t.id); close(); }}>{p.name}</button>
        ))}
        <button class="row-btn accent" onClick={async () => {
          close();
          const name = await askText({ title: 'New playlist', placeholder: 'Give it a name', ok: 'Create' });
          if (name) { const p = createPlaylist(name, [t.id]); showToast(`Added to “${name}”`); view.value = { name: 'collection', kind: 'playlist', key: p.id }; }
        }}><I.Plus size={18} /> New playlist</button>
        <button class="row-btn danger" onClick={async () => {
          close();
          const norm = (x: string) => x.trim().toLowerCase();
          const f = await askForm({ title: 'Delete this song?', message: `“${t.title}” is removed from the server and from your playlists. This cannot be undone. Type the song title to confirm.`, fields: [{ key: 'name', label: 'Song title', placeholder: t.title }], ok: 'Delete', validate: (v) => (norm(v.name || '') === norm(t.title) ? null : 'The title does not match') });
          if (!f) return;
          if (await deleteTrack(t.id)) { showToast('Deleted'); refresh(); } else showToast('Could not delete');
        }}><I.Trash size={18} /> Delete song</button>
      </div>
    </div>
  );
}

const trackSwipe = (t: Track) => gesture({
  ignore: 'button',
  hold() { buzz(25); sheetTrack.value = t; },
  move(el, axis, dx) {
    if (axis !== 'x') return;
    const d = Math.max(0, Math.min(dx, 140));
    el.style.transition = 'none'; el.style.translate = `${d}px 0`;
    const was = el.classList.contains('armed'); el.classList.toggle('armed', d > 80);
    if (!was && d > 80) buzz(15);
  },
  end(el, axis, dx, _dy, fast) {
    el.style.transition = 'translate .22s var(--ease)'; el.style.translate = ''; el.classList.remove('armed');
    if (axis !== 'x') return;
    swiped.at = Date.now();
    if (dx > 80 || (fast && dx > 30)) { buzz(20); player.playNext(t); showToast(`Playing next: ${t.title}`); }
  },
});

export function TrackList({ list, context, playlistId, trackNos }: { list: Track[]; context?: Track[]; playlistId?: string; trackNos?: boolean }) {
  // Show the first screenful immediately, then add the rest in the background: big libraries open instantly.
  const [limit, setLimit] = useState(() => Math.max(40, Math.ceil((((window as any).__scrollWant as number) || 0) / 40) + 30)); // reopening a page scrolled far down: render down to there at once
  useEffect(() => {
    if (limit >= list.length) return;
    // grow when the phone is idle, in steps of 300 rows (each step redraws the list: too small = many redraws, too big = a tap waits)
    const ric = (window as any).requestIdleCallback as ((f: () => void, o?: object) => number) | undefined;
    const grow = () => setLimit((l) => l + 300);
    if (ric) { const id = ric(grow, { timeout: 300 }); return () => (window as any).cancelIdleCallback(id); }
    const id = setTimeout(grow, 40);
    return () => clearTimeout(id);
  }, [limit, list.length]);
  const cur = player.current.value;
  const likedSet = liked.value;
  const dl = downloaded.value, dling = downloading.value, off = offlineNow.value;
  const [drag, setDrag] = useState<{ from: number; to: number; dy: number; h: number } | null>(null);
  const y0 = useRef(0);
  const shift = (i: number) => {
    if (!drag || i === drag.from) return 0;
    if (drag.from < drag.to && i > drag.from && i <= drag.to) return -drag.h;
    if (drag.from > drag.to && i < drag.from && i >= drag.to) return drag.h;
    return 0;
  };
  if (!list.length) return <p class="muted empty">Nothing here yet.</p>;
  return (
    <div class="tracks">
      {!(playlistId && orderEditing.value === playlistId) && (
        <div class="track thead" aria-hidden="true"><span class="idx">#</span><span /><span>Title</span><span class="album">Album</span><span /><span class="dur">Time</span><span /></div>
      )}
      {list.slice(0, limit).map((t, i) => (
        <div key={t.id + i} style={{ '--i': Math.min(i, 14), ...(drag ? { translate: `0 ${drag.from === i ? drag.dy : shift(i)}px`, transition: drag.from === i ? 'none' : 'translate .2s var(--ease)', zIndex: drag.from === i ? 3 : undefined } : {}) }} class={'track' + (playlistId && orderEditing.value === playlistId ? ' hasHandle' + (playlistId !== 'liked' ? ' hasRemove' : '') : '') + (drag?.from === i ? ' dragging' : '') + (cur?.id === t.id ? ' active' : '') + (off && !(t.id in dl) ? ' unavail' : '')}
          onClick={(e) => { if (justSwiped() || (e.target as HTMLElement).closest('.handle')) return; playTapped(context ?? list, i, playlistId ?? null); }}
          {...trackSwipe(t)}>
          {playlistId && orderEditing.value === playlistId && (
            <button class="icon handle rowhandle" aria-label="Drag to reorder" onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => {
                const row = (e.currentTarget as HTMLElement).closest('.track') as HTMLElement;
                const nb = (row.nextElementSibling ?? row.previousElementSibling) as HTMLElement | null;
                const h = nb ? Math.abs(nb.offsetTop - row.offsetTop) : row.offsetHeight;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                y0.current = e.clientY; buzz(10);
                setDrag({ from: i, to: i, dy: 0, h });
              }}
              onPointerMove={(e) => {
                if (!drag) return;
                const dy = e.clientY - y0.current;
                setDrag({ ...drag, dy, to: Math.max(0, Math.min(Math.min(limit, list.length) - 1, drag.from + Math.round(dy / drag.h))) });
              }}
              onPointerUp={() => { if (drag && drag.to !== drag.from) { buzz(15); movePlaylistTrack(playlistId, drag.from, drag.to); } setDrag(null); }}
              onPointerCancel={() => setDrag(null)}><I.Reorder size={18} /></button>
          )}
          <span class="idx">{cur?.id === t.id && player.playing.value ? <span class="eq"><i /><i /><i /></span> : trackNos && t.trackNo ? t.trackNo : i + 1}</span>
          <Cover src={t.cover} size={44} />
          <div class="meta">
            <div class="title">{t.title}<LiveTag t={t} /></div>
            <div class="muted small">{t.id in dl && <span class="dlmark" title="Downloaded"><I.Download size={12} /></span>}{t.id in dling && <span class="dlring" style={{ '--p': `${Math.round(dling[t.id] * 100)}%` }} aria-label="Downloading" />}{t.audiobook && positions.value[t.id] ? <span class="resume">Continue at {fmt(positions.value[t.id].pos)} · </span> : null}{credits(t)}</div>
          </div>
          <div class="muted album">{isAlbum(t.album) ? t.album : ''}</div>
          <button class={'icon' + (likedSet.has(t.id) ? ' on' : '')} aria-label="Like" onClick={(e) => { e.stopPropagation(); toggleLike(t.id); }}><I.Heart on={likedSet.has(t.id)} /></button>
          <span class="muted dur">{fmt(t.duration)}</span>
          {playlistId && playlistId !== 'liked' && orderEditing.value === playlistId ? (
            <button class="icon" aria-label="Remove" onClick={(e) => { e.stopPropagation(); removeFromPlaylist(playlistId, t.id); }}><I.Trash size={18} /></button>
          ) : null}
          <button class="icon" aria-label="More" onClick={(e) => { e.stopPropagation(); sheetTrack.value = t; }}><I.Dots /></button>
        </div>
      ))}
    </div>
  );
}

export const holdTab = signal<string | null>(null); // after a swipe: the old tab stays lit until the new page has slid in
/** The library tab bar. There is only one: the app draws it above the pages (it is not part of a page), so it never slides or gets rebuilt. */
export const LibTabs = () => {
  const cur = holdTab.value ?? view.value.name;
  return (
    <div class="libseg" role="tablist" aria-label="Library">
      {([['songs', 'Songs'], ['albums', 'Albums'], ['artists', 'Artists'], ['playlists', 'Playlists'], ['audiobooks', 'Audiobooks']] as const).map(([n, label]) => (
        <button role="tab" aria-selected={cur === n} class={cur === n ? 'on' : ''} onClick={() => { if (cur !== n) { buzz(6); view.value = { name: n } as never; } }}>{label}</button>
      ))}
    </div>
  );
};

export const PageHead = ({ title, children }: { title: string; children?: ComponentChildren }) => (
  <header class="pagehead"><h1>{title}</h1><div class="grow" />{children}</header>
);

function Controls({ big }: { big?: boolean }) {
  const p = player;
  const s = big ? 30 : 24;
  return (
    <div class={'controls' + (big ? ' big' : '')}>
      <button class={'icon' + (p.shuffle.value ? ' on' : '')} aria-label="Shuffle" onClick={() => p.toggleShuffle()}><I.Shuffle size={20} /></button>
      <button class="icon" aria-label="Previous" onClick={() => p.prev()}><I.Prev size={s} /></button>
      <button class={'play' + (p.buffering.value ? ' buffering' : '')} aria-label={p.playing.value ? 'Pause' : 'Play'} onClick={() => p.toggle()}>{p.playing.value ? <I.Pause size={s} /> : <I.Play size={s} />}</button>
      <button class="icon" aria-label="Next" onClick={() => p.next()}><I.Next size={s} /></button>
      <button class={'icon' + (p.repeat.value !== 'off' ? ' on' : '')} aria-label="Repeat" onClick={() => p.cycleRepeat()}>
        <I.Repeat size={20} />{p.repeat.value === 'one' ? <sup>1</sup> : null}
      </button>
    </div>
  );
}

function Seek() {
  // Custom slider: big touch target, the knob follows the finger exactly, the audio jumps once on release.
  const bar = useRef<HTMLDivElement>(null);
  const [scrub, setScrub] = useState<number | null>(null); // 0..1 while dragging
  const dur = player.duration.value;
  const live = dur ? Math.min(1, player.position.value / dur) : 0;
  const shown = scrub ?? live;
  const ratioAt = (x: number) => {
    const r = bar.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - r.left) / r.width));
  };
  return (
    <div class="seek">
      <span class="muted small tnum">{fmt(shown * dur)}</span>
      <div
        ref={bar} class={'scrubber' + (scrub !== null ? ' drag' : '')} role="slider" tabIndex={0}
        aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(shown * dur)}
        onPointerDown={(e) => { e.stopPropagation(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setScrub(ratioAt(e.clientX)); buzz(6); }}
        onPointerMove={(e) => { if (scrub !== null) setScrub(ratioAt(e.clientX)); }}
        onPointerUp={(e) => { if (scrub === null) return; if (dur) player.seek(ratioAt(e.clientX) * dur); setScrub(null); }}
        onPointerCancel={() => setScrub(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') player.seek(Math.min(dur, player.position.value + 5));
          else if (e.key === 'ArrowLeft') player.seek(Math.max(0, player.position.value - 5));
        }}
      >
        <div class="rail"><div class="fill" style={{ width: `${shown * 100}%` }} /></div>
        <div class="knob" style={{ left: `${shown * 100}%` }}>{scrub !== null && <span class="bubble">{fmt(shown * dur)}</span>}</div>
      </div>
      <span class="muted small tnum">{fmt(dur)}</span>
    </div>
  );
}

export const nowOpen = signal(false);
const nowClosing = signal(false);
export const closeNow = () => { nowClosing.value = true; setTimeout(() => { nowOpen.value = false; nowClosing.value = false; }, 260); };

function growFromMini(el: HTMLElement | null) {
  if (!el || el.dataset.flip) return;
  el.dataset.flip = '1';
  const mini = document.querySelector('.playerbar .np .cover') as HTMLElement | null;
  if (!mini || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const from = mini.getBoundingClientRect(), to = el.getBoundingClientRect();
  const ty = new DOMMatrix(getComputedStyle(el).transform).f; // the entrance animation may already have moved it a bit
  const s = from.width / to.width;
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top - ty + to.height / 2);
  el.animate(
    [{ transform: `translate(${dx}px,${dy}px) scale(${s})`, opacity: 0.9 }, { transform: 'none', opacity: 1 }],
    { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
}

const drag = { x: 0, y: 0, dx: 0, dy: 0, t: 0, on: false, axis: '' };
const dragStart = (e: PointerEvent) => {
  if ((e.target as HTMLElement).closest('input,button,.scrubber')) return;
  Object.assign(drag, { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: Date.now(), on: true, axis: '' });
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
};
const dragMove = (e: PointerEvent) => {
  if (!drag.on) return;
  const el = e.currentTarget as HTMLElement;
  drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y;
  if (!drag.axis && Math.max(Math.abs(drag.dx), Math.abs(drag.dy)) > 10)
    drag.axis = Math.abs(drag.dx) > Math.abs(drag.dy) ? 'x' : 'y';
  const cover = el.querySelector('.npcover') as HTMLElement | null;
  if (drag.axis === 'y') {
    el.style.transition = 'none';
    el.style.transform = `translateY(${Math.max(0, drag.dy)}px)`;
  } else if (drag.axis === 'x' && cover) {
    cover.style.animation = 'none'; cover.style.transition = 'none';
    cover.style.transform = `translateX(${drag.dx * 0.8}px) rotate(${drag.dx / 40}deg)`;
    cover.style.opacity = String(1 - Math.min(0.5, Math.abs(drag.dx) / 400));
  }
};
const dragEnd = (e: PointerEvent) => {
  if (!drag.on) return;
  drag.on = false;
  const el = e.currentTarget as HTMLElement;
  const cover = el.querySelector('.npcover') as HTMLElement | null;
  const ms = Math.max(1, Date.now() - drag.t);
  el.style.transition = ''; el.style.transform = '';
  if (drag.axis === 'y') {
    if (drag.dy > 110 || (drag.dy / ms > 0.5 && drag.dy > 30)) closeNow();
  } else if (drag.axis === 'x' && cover) {
    const go = Math.abs(drag.dx) > 80 || (Math.abs(drag.dx) / ms > 0.5 && Math.abs(drag.dx) > 30);
    const dir = drag.dx < 0 ? -1 : 1;
    if (go) {
      cover.style.transition = 'transform .18s ease-in, opacity .18s';
      cover.style.transform = `translateX(${dir * 120}%)`; cover.style.opacity = '0';
      setTimeout(() => {
        if (dir < 0) player.next(); else player.prev();
        cover.style.transition = 'none'; cover.style.transform = `translateX(${-dir * 60}%)`;
        requestAnimationFrame(() => requestAnimationFrame(() => {
          cover.style.transition = 'transform .3s var(--ease), opacity .3s';
          cover.style.transform = ''; cover.style.opacity = '';
        }));
      }, 180);
    } else {
      cover.style.transition = 'transform .25s var(--ease), opacity .25s';
      cover.style.transform = ''; cover.style.opacity = '';
    }
  }
};

const tint = signal('247, 103, 7');
const tints = new Map<string, string>();
effect(() => {
  const src = player.current.value?.cover;
  if (!src) return void (tint.value = '247, 103, 7');
  const hit = tints.get(src);
  if (hit) return void (tint.value = hit);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 8;
      const g = c.getContext('2d')!; g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data;
      let r = 0, gr = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++; }
      const v = `${Math.round(r / n)}, ${Math.round(gr / n)}, ${Math.round(b / n)}`;
      tints.set(src, v);
      if (player.current.value?.cover === src) tint.value = v;
    } catch { /* tainted canvas: keep default */ }
  };
  img.src = src;
});

const miniSwipe = gesture({
  ignore: 'button',
  move(el, axis, dx) { if (axis === 'x') { el.style.transition = 'none'; el.style.translate = `${dx * 0.5}px 0`; } },
  end(el, axis, dx, dy, fast) {
    el.style.transition = 'translate .22s var(--ease)'; el.style.translate = '';
    if (!axis) return;
    swiped.at = Date.now();
    if (axis === 'y' && (dy < -40 || (fast && dy < -20))) nowOpen.value = true;
    else if (axis === 'x' && (Math.abs(dx) > 70 || (fast && Math.abs(dx) > 30))) { if (dx < 0) player.next(); else player.prev(); }
  },
});

export function PlayerBar() {
  const t = player.current.value;
  if (!t) return null;
  return (
    <>
      <div class="playerbar" style={{ '--tint': tint.value }} onClick={(e) => { if (justSwiped() || (e.target as HTMLElement).closest('button,input')) return; if (matchMedia('(max-width:800px)').matches || (e.target as HTMLElement).closest('.np')) nowOpen.value = true; }}
        {...miniSwipe}>
        <div class="np">
          <Cover src={t.cover} size={52} />
          <div class="meta"><div class="title">{t.title}<LiveTag t={t} /></div><div class="muted small">{credits(t)}</div></div>
          <button class={'icon' + (liked.value.has(t.id) ? ' on' : '')} aria-label="Like" onClick={() => toggleLike(t.id)}><I.Heart on={liked.value.has(t.id)} /></button>
        </div>
        <div class="center"><Controls /><Seek /></div>
        <div class="vol">
          <button class="icon" aria-label="Lyrics" title="Lyrics" onClick={() => { lyricsOn.value = true; nowOpen.value = true; }}><I.Chat size={20} /></button>
          <button class={'icon' + (queueOpen.value ? ' on' : '')} aria-label="Queue" onClick={() => (queueOpen.value = !queueOpen.value)}><I.Queue size={20} /></button>
          <input type="range" min={0} max={1} step={0.01} value={player.volume.value}
            style={{ '--p': `${player.volume.value * 100}%` }} aria-label="Volume"
            onInput={(e) => (player.volume.value = Number((e.target as HTMLInputElement).value))} />
        </div>
        <button class="icon qmini" aria-label="Queue" onClick={() => (queueOpen.value = true)}><I.Queue size={22} /></button>
        <button class={'play mini' + (player.buffering.value ? ' buffering' : '')} aria-label="Play/Pause" onClick={() => player.toggle()}>{player.playing.value ? <I.Pause /> : <I.Play />}</button>
        <div class="miniprog" style={{ width: `${(player.position.value / (player.duration.value || 1)) * 100}%` }} />
      </div>
      {nowOpen.value && (
        <div class={'nowplaying' + (nowClosing.value ? ' closing' : '')} style={{ '--tint': tint.value }}
          onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}>
          <button class="icon close" aria-label="Close" onClick={closeNow}><I.Down size={28} /></button>
          {lyricsOn.value && <LyricsPane t={t} />}
          <div class={'npcover' + (player.playing.value ? ' playing' : '') + (lyricsOn.value ? ' hidden' : '')} ref={growFromMini} onDblClick={(e) => {
            if (!liked.value.has(t.id)) toggleLike(t.id); else buzz(8);
            const h = document.createElement('div'); h.className = 'burst'; h.textContent = '♥';
            (e.currentTarget as HTMLElement).appendChild(h); setTimeout(() => h.remove(), 700);
          }}><Cover src={t.cover} size={Math.min(window.innerWidth - 64, 360)} /></div>
          <div class="npinfo">
            <div key={t.id} class="swapin"><div class="title big">{t.title}</div><div class="muted">{credits(t)}{isAlbum(t.album) ? ` · ${t.album}` : ''}</div></div>
            <button class={'icon' + (liked.value.has(t.id) ? ' on' : '')} aria-label="Like" onClick={() => toggleLike(t.id)}><I.Heart size={26} on={liked.value.has(t.id)} /></button>
          </div>
          <Seek />
          <Controls big />
          <div class="npactions">
            <button class={'upnext lyrbtn' + (lyricsOn.value ? ' on' : '')} onClick={() => (lyricsOn.value = !lyricsOn.value)}><I.Chat size={20} /><span>Lyrics</span></button>
            <button class="upnext" onClick={() => (queueOpen.value = true)}>
            <I.Queue size={20} />
            <span>Up next</span>
            <b>{Math.max(0, player.queue.value.length - player.index.value - 1)}</b>
            <i aria-hidden="true">⌃</i>
          </button>
          </div>
        </div>
      )}
    </>
  );
}

export function LiveTag({ t }: { t: Track }) {
  if (!t.live) return null;
  return <>
    <span class="livetag">LIVE</span>
    {t.liveKind === 'official' && <span class="livetag official">OFFICIAL</span>}
    {t.liveKind === 'crowd' && <span class="livetag crowd">CROWD</span>}
  </>;
}
