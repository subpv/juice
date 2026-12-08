import { signal } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import * as I from './icons';
import {
  addToPlaylist, createPlaylist, liked, player, playlists, removeFromPlaylist, showToast, toggleLike, view,
} from './store';
import type { Track } from './types';
import { queueOpen } from './queue';
import { effect } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import { fmt } from './util';
import { buzz, dismissDown, gesture, justSwiped, swiped } from './gestures';

export const Cover = ({ src, size, round }: { src?: string; size?: number; round?: boolean }) => (
  <div class={'cover' + (round ? ' round' : '')} style={size ? { width: size, height: size } : undefined}>
    {src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} ref={(el) => { if (el?.complete && el.naturalWidth) el.classList.add('in'); }} onLoad={(e) => (e.currentTarget as HTMLElement).classList.add('in')} /> : <I.Music size={Math.round((size ?? 48) / 2.2)} />}
  </div>
);

// ---- "add to playlist" sheet ---------------------------------------------
export const sheetTrack = signal<Track | null>(null);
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
        <div class="muted small">Add to playlist</div>
        {playlists.value.filter((p) => p.id !== 'liked').map((p) => (
          <button class="row-btn" onClick={() => { addToPlaylist(p.id, t.id); close(); }}>{p.name}</button>
        ))}
        <button class="row-btn accent" onClick={() => {
          const name = prompt('Playlist name');
          if (name) { const p = createPlaylist(name, [t.id]); close(); view.value = { name: 'collection', kind: 'playlist', key: p.id }; }
        }}><I.Plus size={18} /> New playlist</button>
      </div>
    </div>
  );
}

/** Swipe a song to the right = "Play next". */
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

export function TrackList({ list, context, playlistId }: { list: Track[]; context?: Track[]; playlistId?: string }) {
  // Show the first screenful immediately, then add the rest in the background: big libraries open instantly.
  const [limit, setLimit] = useState(40);
  useEffect(() => {
    if (limit >= list.length) return;
    const id = setTimeout(() => setLimit((l) => l + 150), 40);
    return () => clearTimeout(id);
  }, [limit, list.length]);
  const cur = player.current.value;
  const likedSet = liked.value;
  if (!list.length) return <p class="muted empty">Nothing here yet.</p>;
  return (
    <div class="tracks">
      {list.slice(0, limit).map((t, i) => (
        <div key={t.id + i} style={{ '--i': Math.min(i, 14) }} class={'track' + (cur?.id === t.id ? ' active' : '')} onDblClick={() => player.playList(context ?? list, i)}
          onClick={(e) => { if (justSwiped()) return; if (matchMedia('(pointer:coarse)').matches || (e.target as HTMLElement).closest('.cover')) player.playList(context ?? list, i); }}
          {...trackSwipe(t)}>
          <span class="idx">{cur?.id === t.id && player.playing.value ? <span class="eq"><i /><i /><i /></span> : i + 1}</span>
          <Cover src={t.cover} size={44} />
          <div class="meta">
            <div class="title">{t.title}</div>
            <div class="muted small">{t.artist}</div>
          </div>
          <div class="muted album">{t.album}</div>
          <button class={'icon' + (likedSet.has(t.id) ? ' on' : '')} aria-label="Like" onClick={(e) => { e.stopPropagation(); toggleLike(t.id); }}><I.Heart on={likedSet.has(t.id)} /></button>
          <span class="muted dur">{fmt(t.duration)}</span>
          {playlistId && playlistId !== 'liked' ? (
            <button class="icon" aria-label="Remove" onClick={(e) => { e.stopPropagation(); removeFromPlaylist(playlistId, t.id); }}><I.Trash size={18} /></button>
          ) : null}
          <button class="icon" aria-label="More" onClick={(e) => { e.stopPropagation(); sheetTrack.value = t; }}><I.Dots /></button>
        </div>
      ))}
    </div>
  );
}

export const PageHead = ({ title, children }: { title: string; children?: ComponentChildren }) => (
  <header class="pagehead"><h1>{title}</h1><div class="grow" />{children}</header>
);

export function Controls({ big }: { big?: boolean }) {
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

export function Seek() {
  // while scrubbing, only move the knob; jump the audio once, when the finger lifts (no stutter)
  const [scrub, setScrub] = useState<number | null>(null);
  const pos = scrub ?? player.position.value, dur = player.duration.value || 1;
  return (
    <div class="seek">
      <span class="muted small tnum">{fmt(pos)}</span>
      <input type="range" min={0} max={dur} step={0.5} value={pos}
        style={{ '--p': `${(pos / dur) * 100}%` }} aria-label="Seek"
        onInput={(e) => setScrub(Number((e.target as HTMLInputElement).value))}
        onChange={(e) => { player.seek(Number((e.target as HTMLInputElement).value)); setScrub(null); }} />
      <span class="muted small tnum">{fmt(player.duration.value)}</span>
    </div>
  );
}

export const nowOpen = signal(false);
const nowClosing = signal(false);
export const sleepMenu = signal(false);
export const closeNow = () => { nowClosing.value = true; setTimeout(() => { nowOpen.value = false; nowClosing.value = false; }, 260); };

/** The big cover grows out of the mini-player cover (shared-element feel). */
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

/** Now-playing gestures: swipe down = close, swipe left = next song, swipe right = previous song. */
const drag = { x: 0, y: 0, dx: 0, dy: 0, t: 0, on: false, axis: '' };
const dragStart = (e: PointerEvent) => {
  if ((e.target as HTMLElement).closest('input,button')) return;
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

/** Average colour of the cover → used to tint the now-playing background. */
export const tint = signal('247, 103, 7');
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

/** Mini player: swipe up = open the song screen, left/right = next/previous song. */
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
      <div class="playerbar" style={{ '--tint': tint.value }} onClick={(e) => { if (!justSwiped() && matchMedia('(max-width:800px)').matches && !(e.target as HTMLElement).closest('button')) nowOpen.value = true; }}
        {...miniSwipe}>
        <div class="np">
          <Cover src={t.cover} size={52} />
          <div class="meta"><div class="title">{t.title}</div><div class="muted small">{t.artist}</div></div>
          <button class={'icon' + (liked.value.has(t.id) ? ' on' : '')} aria-label="Like" onClick={() => toggleLike(t.id)}><I.Heart on={liked.value.has(t.id)} /></button>
        </div>
        <div class="center"><Controls /><Seek /></div>
        <div class="vol">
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
          <div class={'npcover' + (player.playing.value ? ' playing' : '')} ref={growFromMini} onDblClick={(e) => {
            if (!liked.value.has(t.id)) toggleLike(t.id); else buzz(8);
            const h = document.createElement('div'); h.className = 'burst'; h.textContent = '♥';
            (e.currentTarget as HTMLElement).appendChild(h); setTimeout(() => h.remove(), 700);
          }}><Cover src={t.cover} size={Math.min(window.innerWidth - 64, 360)} /></div>
          <div class="npinfo">
            <div key={t.id} class="swapin"><div class="title big">{t.title}</div><div class="muted">{t.artist} · {t.album}</div></div>
            <button class={'icon' + (liked.value.has(t.id) ? ' on' : '')} aria-label="Like" onClick={() => toggleLike(t.id)}><I.Heart size={26} on={liked.value.has(t.id)} /></button>
          </div>
          <Seek />
          <Controls big />
          <div class="npactions">
            <button class="upnext" onClick={() => (queueOpen.value = true)}>
            <I.Queue size={20} />
            <span>Up next</span>
            <b>{Math.max(0, player.queue.value.length - player.index.value - 1)}</b>
            <i aria-hidden="true">⌃</i>
          </button>
            <button class={'sleepbtn' + (player.sleepAt.value ? ' on' : '')} aria-label="Sleep timer" onClick={() => (sleepMenu.value = true)}>
              <I.Moon size={22} />{player.sleepAt.value && <small>{player.sleepAt.value === 'song' ? '1' : Math.max(1, Math.ceil((Number(player.sleepAt.value) - Date.now()) / 60000))}</small>}
            </button>
          </div>
        </div>
      )}
      {sleepMenu.value && (
        <div class="scrim" style={{ zIndex: 40 }} onClick={() => (sleepMenu.value = false)}>
          <div class="sheet" onClick={(e) => e.stopPropagation()}>
            <h3>Sleep timer</h3>
            {([[15, '15 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, '1 hour'], ['song', 'End of this song']] as const).map(([v, label]) => (
              <button class="row-btn" onClick={() => { player.setSleep(v as number | 'song'); sleepMenu.value = false; showToast(v === 'song' ? 'Music stops after this song' : `Music stops in ${label}`); }}>{label}</button>
            ))}
            {player.sleepAt.value && <button class="row-btn accent" onClick={() => { player.setSleep(null); sleepMenu.value = false; }}>Turn off timer</button>}
          </div>
        </div>
      )}
    </>
  );
}
