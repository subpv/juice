import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import { Cover } from './components';
import * as I from './icons';
import { account, artistImg, player, trackById } from './store';
import type { Track, Wrapped as WrappedData } from './types';
import { credits } from './util';

/** Wrapped: a story-style look back at the year. The server only offers it in December. */
export const wrappedOpen = signal(false);

const num = (n: number) => n.toLocaleString();
const PART: Record<string, [string, string]> = {
  morning: ['Early bird', 'Most of your music played in the morning.'],
  afternoon: ['Afternoon listener', 'Your music peaks in the afternoon.'],
  evening: ['Evening listener', 'You press play most when the day winds down.'],
  night: ['Night owl', 'Most of your listening happens late at night.'],
};

export function Wrapped() {
  const [d, setD] = useState<WrappedData | null>(null);
  const [err, setErr] = useState('');
  const [i, setI] = useState(0);
  const close = () => (wrappedOpen.value = false);
  useEffect(() => { account().wrapped().then(setD).catch((e) => setErr(e?.message || 'Could not load')); }, []);

  const T = (id?: string) => (id ? trackById.value.get(id) : undefined);
  const slides: { cls: string; body: preact.ComponentChildren }[] = [];
  if (d?.available && d.year) {
    const year = d.year, plays = d.plays ?? 0;
    const songs = (d.topSongs ?? []).map((x) => ({ t: T(x.id), n: x.n })).filter((x): x is { t: Track; n: number } => !!x.t);
    slides.push({ cls: 'w0', body: <><div class="w-kicker">Juice</div><div class="w-huge">{year}</div><div class="w-title">Wrapped</div><p class="w-sub">Your year in music</p></> });
    if (!plays) {
      slides.push({ cls: 'w1', body: <><div class="w-title">Not much to show yet</div><p class="w-sub">Play some songs and come back – your Wrapped is built from what you listen to this year.</p></> });
    } else {
      const days = (d.minutes ?? 0) / 1440;
      slides.push({ cls: 'w1', body: <>
        <p class="w-sub">This year you listened for</p>
        <div class="w-huge">{num(d.minutes ?? 0)}</div><div class="w-title">minutes</div>
        {days >= 1 && <p class="w-sub">That is about {days >= 10 ? Math.round(days) : days.toFixed(1)} days of non-stop music.</p>}
        <p class="w-fine">{num(plays)} plays · {num(d.songs ?? 0)} different songs · {num(d.artists ?? 0)} artists</p>
      </> });
      if (songs[0]) slides.push({ cls: 'w2', body: <>
        <p class="w-sub">Your song of the year</p>
        <div class="w-cover"><Cover src={songs[0].t.cover} /></div>
        <div class="w-title">{songs[0].t.title}</div>
        <p class="w-sub">{credits(songs[0].t)}</p>
        <p class="w-fine">played {num(songs[0].n)} times</p>
      </> });
      if (songs.length > 1) slides.push({ cls: 'w3', body: <>
        <div class="w-title">Your top songs</div>
        <ol class="w-list">{songs.map(({ t, n }, k) => (
          <li key={t.id}><span class="w-rank">{k + 1}</span><div class="w-thumb"><Cover src={t.cover} /></div><div class="w-meta"><b>{t.title}</b><span>{credits(t)}</span></div><span class="w-count">{num(n)}×</span></li>
        ))}</ol>
      </> });
      const arts = d.topArtists ?? [];
      if (arts[0]) slides.push({ cls: 'w4', body: <>
        <p class="w-sub">Your top artist</p>
        <div class="w-cover round"><Cover round src={artistImg(arts[0].name) ?? T(arts[0].trackId)?.cover} /></div>
        <div class="w-title">{arts[0].name}</div>
        <p class="w-fine">{num(arts[0].n)} plays</p>
        {arts.length > 1 && <ol class="w-list small">{arts.slice(1).map((a, k) => <li key={a.name}><span class="w-rank">{k + 2}</span><div class="w-meta"><b>{a.name}</b></div><span class="w-count">{num(a.n)}×</span></li>)}</ol>}
      </> });
      const albums = d.topAlbums ?? [];
      if (albums.length) slides.push({ cls: 'w5', body: <>
        <div class="w-title">Your top albums</div>
        <ol class="w-list">{albums.slice(0, 5).map((a, k) => (
          <li key={a.name}><span class="w-rank">{k + 1}</span><div class="w-thumb"><Cover src={T(a.trackId)?.cover} /></div><div class="w-meta"><b>{a.name}</b><span>{a.artist}</span></div><span class="w-count">{num(a.n)}×</span></li>
        ))}</ol>
      </> });
      const genres = d.topGenres ?? [];
      if (genres.length) slides.push({ cls: 'w6', body: <>
        <p class="w-sub">Your sound</p>
        <div class="w-title">{genres[0].name}</div>
        <div class="w-bars">{genres.map((g) => <div key={g.name}><span>{g.name}</span><i style={{ '--w': `${Math.max(6, g.pct)}%` }} /><em>{g.pct}%</em></div>)}</div>
      </> });
      const part = d.partOfDay ? PART[d.partOfDay.name] : null;
      slides.push({ cls: 'w7', body: <>
        {part && <><p class="w-sub">You are an</p><div class="w-title">{part[0]}</div><p class="w-sub">{part[1]}</p></>}
        <div class="w-stats">
          {d.busiestDay && <div><b>{new Date(d.busiestDay.date + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</b><span>your busiest day · {num(d.busiestDay.plays)} plays</span></div>}
          {(d.streak ?? 0) > 1 && <div><b>{d.streak} days</b><span>longest streak in a row</span></div>}
          <div><b>{num(d.daysListened ?? 0)}</b><span>days with music</span></div>
        </div>
      </> });
      slides.push({ cls: 'w8', body: <>
        <div class="w-kicker">Juice Wrapped {year}</div>
        <div class="w-sum">
          <div class="w-sumrow"><b>{num(d.minutes ?? 0)}</b><span>minutes</span></div>
          {songs.length > 0 && <div><span class="w-label">Top songs</span>{songs.slice(0, 3).map((s, k) => <p key={s.t.id}>{k + 1}. {s.t.title}</p>)}</div>}
          {arts.length > 0 && <div><span class="w-label">Top artists</span>{arts.slice(0, 3).map((a, k) => <p key={a.name}>{k + 1}. {a.name}</p>)}</div>}
        </div>
        {songs.length > 0 && <button class="pill" onClick={(e) => { e.stopPropagation(); player.playList(songs.map((s) => s.t), 0); close(); }}><I.Play size={18} /> Play my top songs</button>}
        <button class="pill ghost" onClick={(e) => { e.stopPropagation(); close(); }}>Close</button>
      </> });
    }
  }
  const last = slides.length - 1;
  const go = (n: number) => { if (n < 0) return; if (n > last) return; setI(n); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'ArrowLeft') go(i - 1);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  return (
    <div class={'wrapped ' + (slides[i]?.cls ?? 'w0')} role="dialog" aria-modal="true" aria-label="Wrapped">
      <div class="w-progress">{slides.map((_, k) => <i class={k < i ? 'done' : k === i ? 'now' : ''} />)}</div>
      <button class="w-close icon" aria-label="Close" onClick={close}><I.X size={26} /></button>
      <div class="w-tap" onClick={(e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) go(i - 1); else go(i + 1); }}>
        {!d && !err && <p class="w-sub">Loading…</p>}
        {err && <p class="w-sub">{err}</p>}
        {d && !d.available && <><div class="w-title">Wrapped is not open</div><p class="w-sub">It shows up on 1 December and is gone again on 1 January.</p></>}
        {slides[i] && <div class="w-slide" key={i}>{slides[i].body}</div>}
      </div>
    </div>
  );
}
