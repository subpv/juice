import { signal } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import * as I from './icons';
import {
  addToPlaylist, createPlaylist, liked, player, playlists, removeFromPlaylist, toggleLike, view,
} from './store';
import type { Track } from './types';
import { fmt } from './util';

export const Cover = ({ src, size, round }: { src?: string; size?: number; round?: boolean }) => (
  <div class={'cover' + (round ? ' round' : '')} style={size ? { width: size, height: size } : undefined}>
    {src ? <img src={src} alt="" loading="lazy" /> : <I.Music size={Math.round((size ?? 48) / 2.2)} />}
  </div>
);

// ---- "add to playlist" sheet ---------------------------------------------
export const sheetTrack = signal<Track | null>(null);
export function Sheet() {
  const t = sheetTrack.value;
  if (!t) return null;
  const close = () => (sheetTrack.value = null);
  return (
    <div class="scrim" onClick={close}>
      <div class="sheet" onClick={(e) => e.stopPropagation()}>
        <h3>{t.title}</h3>
        <button class="row-btn" onClick={() => { player.playNext(t); close(); }}>Play next</button>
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

export function TrackList({ list, context, playlistId }: { list: Track[]; context?: Track[]; playlistId?: string }) {
  const cur = player.current.value;
  const likedSet = liked.value;
  if (!list.length) return <p class="muted empty">Nothing here yet.</p>;
  return (
    <div class="tracks">
      {list.map((t, i) => (
        <div key={t.id + i} class={'track' + (cur?.id === t.id ? ' active' : '')} onDblClick={() => player.playList(context ?? list, i)}
          onClick={(e) => { if (matchMedia('(pointer:coarse)').matches || (e.target as HTMLElement).closest('.cover')) player.playList(context ?? list, i); }}>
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
      <button class="play" aria-label={p.playing.value ? 'Pause' : 'Play'} onClick={() => p.toggle()}>{p.playing.value ? <I.Pause size={s} /> : <I.Play size={s} />}</button>
      <button class="icon" aria-label="Next" onClick={() => p.next()}><I.Next size={s} /></button>
      <button class={'icon' + (p.repeat.value !== 'off' ? ' on' : '')} aria-label="Repeat" onClick={() => p.cycleRepeat()}>
        <I.Repeat size={20} />{p.repeat.value === 'one' ? <sup>1</sup> : null}
      </button>
    </div>
  );
}

export const Seek = () => (
  <div class="seek">
    <span class="muted small">{fmt(player.position.value)}</span>
    <input type="range" min={0} max={player.duration.value || 1} step={0.5} value={player.position.value}
      style={{ '--p': `${(player.position.value / (player.duration.value || 1)) * 100}%` }}
      aria-label="Seek" onInput={(e) => player.seek(Number((e.target as HTMLInputElement).value))} />
    <span class="muted small">{fmt(player.duration.value)}</span>
  </div>
);

export const nowOpen = signal(false);

export function PlayerBar() {
  const t = player.current.value;
  if (!t) return null;
  return (
    <>
      <div class="playerbar" onClick={(e) => { if (matchMedia('(max-width:800px)').matches && !(e.target as HTMLElement).closest('button')) nowOpen.value = true; }}>
        <div class="np">
          <Cover src={t.cover} size={52} />
          <div class="meta"><div class="title">{t.title}</div><div class="muted small">{t.artist}</div></div>
          <button class={'icon' + (liked.value.has(t.id) ? ' on' : '')} aria-label="Like" onClick={() => toggleLike(t.id)}><I.Heart on={liked.value.has(t.id)} /></button>
        </div>
        <div class="center"><Controls /><Seek /></div>
        <div class="vol">
          <I.Music size={18} />
          <input type="range" min={0} max={1} step={0.01} value={player.volume.value}
            style={{ '--p': `${player.volume.value * 100}%` }} aria-label="Volume"
            onInput={(e) => (player.volume.value = Number((e.target as HTMLInputElement).value))} />
        </div>
        <button class="play mini" aria-label="Play/Pause" onClick={() => player.toggle()}>{player.playing.value ? <I.Pause /> : <I.Play />}</button>
        <div class="miniprog" style={{ width: `${(player.position.value / (player.duration.value || 1)) * 100}%` }} />
      </div>
      {nowOpen.value && (
        <div class="nowplaying">
          <button class="icon close" aria-label="Close" onClick={() => (nowOpen.value = false)}><I.Down size={28} /></button>
          <Cover src={t.cover} size={Math.min(window.innerWidth - 64, 360)} />
          <div class="npinfo">
            <div><div class="title big">{t.title}</div><div class="muted">{t.artist} · {t.album}</div></div>
            <button class={'icon' + (liked.value.has(t.id) ? ' on' : '')} aria-label="Like" onClick={() => toggleLike(t.id)}><I.Heart size={26} on={liked.value.has(t.id)} /></button>
          </div>
          <Seek />
          <Controls big />
        </div>
      )}
    </>
  );
}
