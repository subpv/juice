import { signal } from '@preact/signals';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Cover } from './components';
import * as I from './icons';
import { account, artistImg, player, trackById } from './store';
import type { Track, Wrapped as WrappedData } from './types';
import { credits } from './util';

/** Wrapped: a story-style look back at the year. The server only offers it in December. */
export const wrappedOpen = signal(false);

const num = (n: number) => n.toLocaleString();
/** Listening time in hours (minutes only while it is still under an hour). */
const listenTime = (min: number) => min >= 60 ? { n: Math.round(min / 60), unit: Math.round(min / 60) === 1 ? 'hour' : 'hours' } : { n: Math.round(min), unit: Math.round(min) === 1 ? 'minute' : 'minutes' };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A number that counts up to its value. */
function Count({ to }: { to: number }) {
  const [v, setV] = useState(calm() ? to : 0);
  useEffect(() => {
    if (calm()) return;
    let raf = 0; const t0 = performance.now(), dur = 1400;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / dur); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{num(v)}</>;
}
const CONFETTI = ['#fff', '#ffd43b', '#ff8787', '#74c0fc', '#69db7c', '#f783ac'];
function Confetti() {
  const bits = useMemo(() => Array.from({ length: 46 }, (_, k) => ({ x: (k * 37) % 100, d: (k % 9) * 0.18, t: 2.6 + (k % 5) * 0.45, c: CONFETTI[k % CONFETTI.length], r: (k * 53) % 360, w: 6 + (k % 3) * 3 })), []);
  return <div class="w-confetti" aria-hidden="true">{bits.map((b) => <i style={{ left: `${b.x}%`, background: b.c, width: b.w, height: b.w * 1.6, animationDelay: `${b.d}s`, animationDuration: `${b.t}s`, rotate: `${b.r}deg` }} />)}</div>;
}
/** Background music for the story: the listener's own favourites, fading from song to song. */
function useSoundtrack(wanted: Track | undefined, muted: boolean, held: boolean) {
  const cur = useRef<{ a: HTMLAudioElement; id: string } | null>(null);
  const level = () => Math.min(1, player.volume.value * 0.75);
  const fade = (a: HTMLAudioElement, to: number, ms: number, done?: () => void) => {
    const from = a.volume, t0 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) requestAnimationFrame(step); else done?.(); };
    step();
  };
  useEffect(() => {
    const old = cur.current;
    if (!wanted || muted) { if (old) { cur.current = null; fade(old.a, 0, 400, () => old.a.pause()); } return; }
    if (old?.id === wanted.id) { if (old.a.paused && !held) old.a.play().catch(() => {}); return; }
    if (old) fade(old.a, 0, 700, () => old.a.pause());
    const a = new Audio(wanted.url);
    a.volume = 0; a.loop = true; a.preload = 'auto';
    a.addEventListener('loadedmetadata', () => { if (a.duration > 60) a.currentTime = a.duration * 0.25; }, { once: true }); // start in the middle of the song, not at the intro
    cur.current = { a, id: wanted.id };
    a.play().then(() => fade(a, level(), 1400)).catch(() => {});
  }, [wanted?.id, muted]);
  useEffect(() => { const c = cur.current; if (!c) return; if (held) c.a.pause(); else if (!muted) c.a.play().catch(() => {}); }, [held]);
  useEffect(() => () => { const c = cur.current; cur.current = null; if (c) { c.a.pause(); c.a.src = ''; } }, []);
}
const SECS: Record<string, number> = { w0: 4.5, w1: 6, w2: 6.5, w3: 7, w4: 6.5, w5: 6.5, w6: 6, w7: 7 };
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
  const [muted, setMuted] = useState(localStorage.getItem('juice.wrappedMute') === '1');
  useEffect(() => { // the main player rests while the story plays, and carries on afterwards
    const was = player.playing.value, id = player.current.value?.id;
    if (was) player.userPause();
    return () => { if (was && player.current.value?.id === id && player.audio.paused) player.audio.play().catch(() => {}); };
  }, []);
  useEffect(() => { account().wrapped().then(setD).catch((e) => setErr(e?.message || 'Could not load')); }, []);

  const T = (id?: string) => (id ? trackById.value.get(id) : undefined);
  const slides: { cls: string; body: preact.ComponentChildren }[] = [];
  if (d?.available && d.year) {
    const year = d.year, plays = d.plays ?? 0;
    const songs = (d.topSongs ?? []).map((x) => ({ t: T(x.id), n: x.n })).filter((x): x is { t: Track; n: number } => !!x.t);
    slides.push({ cls: 'w0', body: <><div class="w-kicker">Juice</div><div class="w-huge">{year}</div><div class="w-title">Wrapped</div><p class="w-sub">Your year in music</p>{(d.daysLeft ?? 0) > 0 && <p class="w-fine">Still counting – it keeps updating until 31 December</p>}</> });
    if (!plays) {
      slides.push({ cls: 'w1', body: <><div class="w-title">Not much to show yet</div><p class="w-sub">Play some songs and come back – your Wrapped is built from what you listen to this year.</p></> });
    } else {
      const days = (d.minutes ?? 0) / 1440;
      slides.push({ cls: 'w1', body: <>
        <p class="w-sub">This year you listened for</p>
        <div class="w-huge"><Count to={listenTime(d.minutes ?? 0).n} /></div><div class="w-title">{listenTime(d.minutes ?? 0).unit}</div>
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
          <li key={t.id} style={{ '--k': k }}><span class="w-rank">{k + 1}</span><div class="w-thumb"><Cover src={t.cover} /></div><div class="w-meta"><b>{t.title}</b><span>{credits(t)}</span></div><span class="w-count">{num(n)}×</span></li>
        ))}</ol>
      </> });
      const arts = d.topArtists ?? [];
      if (arts[0]) slides.push({ cls: 'w4', body: <>
        <p class="w-sub">Your top artist</p>
        <div class="w-cover round"><Cover round src={artistImg(arts[0].name) ?? T(arts[0].trackId)?.cover} /></div>
        <div class="w-title">{arts[0].name}</div>
        <p class="w-fine">{num(arts[0].n)} plays</p>
        {arts.length > 1 && <ol class="w-list small">{arts.slice(1).map((a, k) => <li key={a.name} style={{ '--k': k + 1 }}><span class="w-rank">{k + 2}</span><div class="w-meta"><b>{a.name}</b></div><span class="w-count">{num(a.n)}×</span></li>)}</ol>}
      </> });
      const albums = d.topAlbums ?? [];
      if (albums.length) slides.push({ cls: 'w5', body: <>
        <div class="w-title">Your top albums</div>
        <ol class="w-list">{albums.slice(0, 5).map((a, k) => (
          <li key={a.name} style={{ '--k': k }}><span class="w-rank">{k + 1}</span><div class="w-thumb"><Cover src={T(a.trackId)?.cover} /></div><div class="w-meta"><b>{a.name}</b><span>{a.artist}</span></div><span class="w-count">{num(a.n)}×</span></li>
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
        <Confetti />
        <div class="w-kicker">Juice Wrapped {year}</div>
        <div class="w-sum">
          <div class="w-sumrow"><b>{num(listenTime(d.minutes ?? 0).n)}</b><span>{listenTime(d.minutes ?? 0).unit}</span></div>
          {songs.length > 0 && <div><span class="w-label">Top songs</span>{songs.slice(0, 3).map((s, k) => <p key={s.t.id}>{k + 1}. {s.t.title}</p>)}</div>}
          {arts.length > 0 && <div><span class="w-label">Top artists</span>{arts.slice(0, 3).map((a, k) => <p key={a.name}>{k + 1}. {a.name}</p>)}</div>}
        </div>
        {(d.daysLeft ?? 0) > 0 && <p class="w-fine">{d.daysLeft} more day{d.daysLeft === 1 ? '' : 's'} of listening still count – check back before the year ends.</p>}
        {songs.length > 0 && <button class="pill" onClick={(e) => { e.stopPropagation(); player.playList(songs.map((s) => s.t), 0); close(); }}><I.Play size={18} /> Play my top songs</button>}
        <button class="pill ghost" onClick={(e) => { e.stopPropagation(); close(); }}>Close</button>
      </> });
    }
  }
  const last = slides.length - 1;
  const go = (n: number) => { if (n < 0) return; if (n > last) return; setI(n); };
  const auto = !calm();
  const [held, setHeld] = useState(false);
  const downAt = useRef(0);
  const ranked = (d?.topSongs ?? []).map((x) => T(x.id)).filter((x): x is Track => !!x);
  const cls = slides[i]?.cls;
  // the music is always about what is on screen: your #1 song, then the top songs one after another, the top artist's and the top album's favourite song
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (cls !== 'w3' || held) return;
    const id = setInterval(() => setTick((n) => n + 1), 2600);
    return () => clearInterval(id);
  }, [cls, held]);
  const lastPick = useRef<Track | undefined>(undefined);
  const pick = !d?.available ? undefined
    : cls === 'w3' ? ranked[tick % Math.min(3, ranked.length || 1)]
    : cls === 'w4' ? T(d.topArtists?.[0]?.trackId) ?? ranked[0]
    : cls === 'w5' ? T(d.topAlbums?.[0]?.trackId) ?? ranked[0]
    : cls === 'w0' || cls === 'w1' || cls === 'w2' || cls === 'w8' ? ranked[0]
    : lastPick.current; // genre / habits: not about one song, so the music just carries on
  if (pick) lastPick.current = pick;
  useSoundtrack(pick, muted, held);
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
    <div class={'wrapped ' + (slides[i]?.cls ?? 'w0') + (held ? ' held' : '')} role="dialog" aria-modal="true" aria-label="Wrapped">
      <div class="w-bg" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div class="w-progress">{slides.map((_, k) => k === i && auto && i < last
        ? <i key={'n' + i} class="now fill" style={{ '--dur': `${SECS[slides[i].cls] ?? 6}s` }} onAnimationEnd={() => go(i + 1)} />
        : <i key={k} class={k < i ? 'done' : k === i ? 'now' : ''} />)}</div>
      <button class="w-mute icon" aria-label={muted ? 'Turn music on' : 'Turn music off'} onClick={() => { const m = !muted; setMuted(m); localStorage.setItem('juice.wrappedMute', m ? '1' : '0'); }}>{muted ? <I.Mute size={24} /> : <I.Volume size={24} />}</button>
      <button class="w-close icon" aria-label="Close" onClick={close}><I.X size={26} /></button>
      <div class="w-tap"
        onPointerDown={() => { downAt.current = Date.now(); setHeld(true); }}
        onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onPointerLeave={() => setHeld(false)}
        onClick={(e) => { if (Date.now() - downAt.current > 280) return; /* a long press only pauses */ const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) go(i - 1); else go(i + 1); }}>
        {!d && !err && <p class="w-sub">Loading…</p>}
        {err && <p class="w-sub">{err}</p>}
        {d && !d.available && <><div class="w-title">Wrapped is not open</div><p class="w-sub">It shows up on 1 December and is gone again on 1 January.</p></>}
        {slides[i] && <div class="w-slide" key={i}>{slides[i].body}</div>}
      </div>
    </div>
  );
}
