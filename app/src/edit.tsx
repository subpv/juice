import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Cover } from './components';
import { account, artistImages, artistImg, player, replaceTracks, showToast, view } from './store';
import { LIVE_OPTIONS, liveChoice } from './types';
import type { Lyrics, Track } from './types';

export const editing = signal<{ kind: 'track' | 'album' | 'artist'; tracks: Track[]; key?: string; name?: string } | null>(null);
export const lyricsEditing = signal<Track | null>(null);

const list = (s: string) => s.split(/[,;]|\s&\s/).map((x) => x.trim()).filter(Boolean);

async function prepareCover(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('Could not read the image'))), 'image/jpeg', 0.9));
}

export function EditSheet() {
  const e = editing.value;
  const [v, setV] = useState<Record<string, string>>({});
  const [cover, setCover] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!e) return;
    const t = e.tracks[0];
    setCover(null);
    if (e.kind === 'artist') return;
    setV(e.kind === 'track'
      ? { title: t.title, artist: t.artist, feat: (t.artists ?? []).slice(1).join(', '), album: t.album, trackNo: t.trackNo?.toString() ?? '', discNo: t.discNo?.toString() ?? '', date: t.date ?? t.year?.toString() ?? '', genre: t.genre ?? '', producers: (t.producers ?? []).join(', '), hoer: t.audiobook ? '1' : '', live: liveChoice(t) }
      : { album: t.album, artist: t.artist, date: t.date ?? t.year?.toString() ?? '', genre: t.genre ?? '', hoer: e.tracks.every((x) => x.audiobook) ? '1' : '', live: e.tracks.every((x) => liveChoice(x) === liveChoice(t)) ? liveChoice(t) : 'mixed' });
  }, [e]);
  if (!e) return null;
  const close = () => (editing.value = null);
  const set = (k: string) => (ev: Event) => setV({ ...v, [k]: (ev.target as HTMLInputElement).value });
  const field = (k: string, label: string, extra: Record<string, unknown> = {}) => (
    <label>{label}<input value={v[k] ?? ''} onInput={set(k)} autocomplete="off" {...extra} /></label>
  );
  const save = async () => {
    setBusy(true);
    try {
      const b = account();
      if (e.kind === 'artist') {
        if (cover) { const rev = await b.setArtistImage(e.key!, cover.blob); artistImages.value = { ...artistImages.value, [e.key!]: rev }; }
        showToast('Saved'); close(); return;
      }
      const ids = e.tracks.map((t) => t.id);
      if (cover) await b.setCover(ids[0], cover.blob, e.kind === 'album', e.kind === 'album' ? ids : undefined);
      const fields: Record<string, unknown> = e.kind === 'track'
        ? { title: v.title, artist: v.artist, artists: [v.artist, ...list(v.feat ?? '')], album: v.album, trackNo: v.trackNo, discNo: v.discNo, date: v.date, genre: v.genre, producers: list(v.producers ?? ''), audiobook: !!v.hoer, ...liveFields(v.live) }
        : { album: v.album, artist: v.artist, date: v.date, genre: v.genre, audiobook: !!v.hoer, ...liveFields(v.live) };
      replaceTracks(await b.editTracks(ids, fields));
      const cv = view.value;
      if (e.kind === 'album' && cv.name === 'collection' && cv.kind === 'album' && v.album.trim() && cv.key === e.tracks[0].album) view.value = { ...cv, key: v.album.trim() };
      showToast('Saved');
      close();
    } catch (err) { showToast((err as Error).message === 'Failed to fetch' ? 'Cannot reach server' : (err as Error).message); }
    finally { setBusy(false); }
  };
  const valid = e.kind === 'artist' ? !!cover : e.kind === 'track' ? !!v.title?.trim() && !!v.artist?.trim() : !!v.album?.trim() && !!v.artist?.trim();
  return (
    <div class="dlg-scrim" onClick={close}>
      <form class="dlg tall" role="dialog" aria-modal="true" onClick={(ev) => ev.stopPropagation()} onSubmit={(ev) => { ev.preventDefault(); if (valid && !busy) save(); }}>
        <h3>{e.kind === 'album' ? 'Edit album' : e.kind === 'artist' ? `Picture for ${e.name}` : 'Edit song'}</h3>
        <div class="editcover">
          {cover ? <img src={cover.url} alt="" /> : <Cover src={e.kind === 'artist' ? artistImg(e.key!) ?? e.tracks.find((t) => t.cover)?.cover : e.tracks.find((t) => t.cover)?.cover} size={88} round={e.kind === 'artist'} />}
          <div>
            <button type="button" class="pill ghost" onClick={() => file.current?.click()}>{e.kind === 'artist' ? 'Choose picture' : 'Change cover'}</button>
            {e.kind === 'artist' && e.key! in artistImages.value && <button type="button" class="link danger small" onClick={async () => {
              try { await account().removeArtistImage(e.key!); const m = { ...artistImages.value }; delete m[e.key!]; artistImages.value = m; showToast('Picture removed'); close(); } catch (err) { showToast((err as Error).message); }
            }}>Remove my picture</button>}
            {e.kind === 'album' && <span class="muted small">Applies to every song on the album.</span>}
          </div>
          <input ref={file} type="file" accept="image/*" hidden onChange={async (ev) => {
            const f = (ev.target as HTMLInputElement).files?.[0];
            if (!f) return;
            try { const blob = await prepareCover(f); setCover({ blob, url: URL.createObjectURL(blob) }); } catch { showToast('That image could not be read'); }
          }} />
        </div>
        <div class="dlg-fields">
          {e.kind === 'artist' ? <p class="muted small">{e.key?.startsWith('pl:') ? 'Pick any photo – it becomes the playlist’s picture.' : 'Pick any photo – it is shown on the artist’s page and in the Artists list.'}</p> : e.kind === 'track' ? <>
            {field('title', 'Title')}
            {field('artist', 'Artist')}
            {field('feat', 'More artists (feat. or second main artist)', { placeholder: 'comma separated' })}
            {field('album', 'Album')}
            <div class="two">{field('trackNo', 'Track #', { inputMode: 'numeric' })}{field('discNo', 'Disc #', { inputMode: 'numeric' })}</div>
            <div class="two">{field('date', 'Release date', { placeholder: 'YYYY-MM-DD' })}{field('genre', 'Genre')}</div>
            {field('producers', 'Producers', { placeholder: 'comma separated' })}
            <label>Recording <select value={v.live} onChange={(ev) => setV({ ...v, live: (ev.target as HTMLSelectElement).value })}>{v.live === 'mixed' && <option value="mixed">Mixed (leave as is)</option>}{v.live === 'live' && <option value="live">Live · pick official or crowd</option>}{LIVE_OPTIONS.map(([k, n]) => <option value={k}>{n}</option>)}</select></label>
            <label class="check"><input type="checkbox" checked={!!v.hoer} onChange={(ev) => setV({ ...v, hoer: (ev.target as HTMLInputElement).checked ? '1' : '' })} /> Audiobook <span class="muted small">(remembers where you stopped)</span></label>
          </> : <>
            {field('album', 'Album')}
            {field('artist', 'Artist')}
            <div class="two">{field('date', 'Release date', { placeholder: 'YYYY-MM-DD' })}{field('genre', 'Genre')}</div>
            <label>Recording <select value={v.live} onChange={(ev) => setV({ ...v, live: (ev.target as HTMLSelectElement).value })}>{v.live === 'mixed' && <option value="mixed">Mixed (leave as is)</option>}{v.live === 'live' && <option value="live">Live · pick official or crowd</option>}{LIVE_OPTIONS.map(([k, n]) => <option value={k}>{n}</option>)}</select></label>
            <label class="check"><input type="checkbox" checked={!!v.hoer} onChange={(ev) => setV({ ...v, hoer: (ev.target as HTMLInputElement).checked ? '1' : '' })} /> Audiobook <span class="muted small">(remembers where you stopped)</span></label>
          </>}
        </div>
        <div class="dlg-actions">
          <button type="button" class="pill ghost" onClick={close}>Cancel</button>
          <button type="submit" class="pill" disabled={!valid || busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}

export function LyricsEditor() {
  const t = lyricsEditing.value;
  const [text, setText] = useState('');
  const [busy, setBusy] = useState('');
  const [fit, setFit] = useState(true);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!t) return;
    setText('');
    account().getLyrics(t.id).then((l) => setText(l?.text ?? ''));
  }, [t]);
  if (!t) return null;
  const needsSync = !t.audiobook && text.trim().length > 20 && !/\[\d+:\d{2}/.test(text);
  const close = () => (lyricsEditing.value = null);
  const save = async () => {
    setBusy('save');
    try {
      await account().saveLyrics(t.id, text); lyricsCache.delete(t.id);
      let msg = text.trim() ? 'Lyrics saved' : 'Lyrics removed';
      if (needsSync && fit) {
        try { await account().alignLyrics(t.id); msg = 'Lyrics saved – fitting them to the song, this takes a few minutes'; } catch (e) { msg = 'Lyrics saved (' + (e as Error).message + ')'; }
      }
      showToast(msg); close();
    }
    catch (err) { showToast((err as Error).message); } finally { setBusy(''); }
  };
  return (
    <div class="dlg-scrim" onClick={close}>
      <form class="dlg tall" role="dialog" aria-modal="true" onClick={(ev) => ev.stopPropagation()} onSubmit={(ev) => { ev.preventDefault(); save(); }}>
        <h3>Lyrics</h3>
        <p class="muted small">{t.title} – {t.artist}</p>
        <div class="dlg-fields">
          <textarea rows={10} value={text} onInput={(ev) => setText((ev.target as HTMLTextAreaElement).value)}
            placeholder={'Paste the lyrics here.\n\nFor lyrics that follow the song, use timestamps:\n[00:12.50] First line\n[00:17.00] Second line'} />
        </div>
        <div class="lyrtools">
          <button type="button" class="pill ghost" onClick={() => file.current?.click()}>Import .lrc / .txt</button>
          <button type="button" class="pill ghost" disabled={busy === 'find'} onClick={async () => {
            setBusy('find');
            try { const l = await account().lookupLyrics(t.id); setText(l.text); showToast(l.synced ? 'Found synced lyrics' : 'Found lyrics'); }
            catch (err) { showToast((err as Error).message === 'nothing found online' ? 'Nothing found online for this song' : 'Could not search online'); }
            finally { setBusy(''); }
          }}>{busy === 'find' ? 'Searching…' : 'Search online'}</button>
          <input ref={file} type="file" accept=".lrc,.txt,text/plain" hidden onChange={async (ev) => { const f = (ev.target as HTMLInputElement).files?.[0]; if (f) setText((await f.text()).trim()); }} />
        </div>
        <p class="muted small">Unreleased songs won’t be found online – paste them here or import an .lrc file. Put a .lrc next to the song on the server and it is picked up automatically.</p>
        {needsSync && <label class="check"><input type="checkbox" checked={fit} onChange={(ev) => setFit((ev.target as HTMLInputElement).checked)} /> Fit these lyrics to the song automatically (a few minutes)</label>}
        <div class="dlg-actions">
          <button type="button" class="pill ghost" onClick={close}>Cancel</button>
          <button type="submit" class="pill" disabled={busy === 'save'}>Save</button>
        </div>
      </form>
    </div>
  );
}

const lyricsCache = new Map<string, Lyrics | null>();
const loadLyrics = async (id: string) => {
  if (lyricsCache.get(id)) return lyricsCache.get(id)!;
  const l = await account().getLyrics(id).catch(() => null);
  if (l?.synced) lyricsCache.set(id, l); // only finished (timed) lyrics are kept; plain ones may get times soon // "none" is not remembered: the server may have found the words by now
  return l;
};
interface LrcLine { t: number; text: string }
function parseLrc(text: string): LrcLine[] {
  const out: LrcLine[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d{2})(?:[.:](\d+))?\]/g)];
    if (!stamps.length) continue;
    const line = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const m of stamps) out.push({ t: Number(m[1]) * 60 + Number(m[2]) + (m[3] ? Number('0.' + m[3]) : 0), text: line });
  }
  return out.sort((a, b) => a.t - b.t);
}

export const lyricsOn = signal(false);

export function LyricsPane({ t }: { t: Track }) {
  const [l, setL] = useState<Lyrics | null | undefined>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const [fitting, setFitting] = useState<string | null>(null); // null = nothing running, '' = running, else the failure
  useEffect(() => { // while the server is fitting the text, look for the result now and then
    if (fitting !== '') return;
    const iv = setInterval(async () => {
      const s = await account().alignStatus(t.id).catch(() => null);
      if (!s || s.state === 'working') return;
      if (s.state === 'failed') { setFitting(s.message ?? 'Failed'); return; }
      setFitting(null); lyricsCache.delete(t.id); setL(await account().getLyrics(t.id).catch(() => null));
    }, 8000);
    return () => clearInterval(iv);
  }, [fitting, t.id]);
  useEffect(() => { setL(undefined); let live = true; loadLyrics(t.id).then((x) => live && setL(x)); return () => { live = false; }; }, [t.id, lyricsEditing.value === null]);
  const lines = l?.synced ? parseLrc(l.text) : null;
  let active = -1;
  if (lines) { const p = player.position.value + 0.25; for (let i = 0; i < lines.length; i++) if (lines[i].t <= p) active = i; else break; }
  useEffect(() => {
    const el = box.current?.querySelector('.on') as HTMLElement | null;
    if (el && box.current) box.current.scrollTo({ top: el.offsetTop - box.current.clientHeight / 2 + el.clientHeight / 2, behavior: 'smooth' });
  }, [active]);
  return (
    <div class={'lyrics' + (lines ? ' synced' : '')} ref={box}>
      {l === undefined && <p class="muted">Loading…</p>}
      {l === null && (
        <div class="nolyrics">
          <p class="muted">No lyrics for this song yet.</p>
          <button class="pill ghost" onClick={() => (lyricsEditing.value = t)}>Add lyrics</button>
          {!t.audiobook && <button class="link small" onClick={async () => {
            try { await account().recogniseLyrics(t.id); showToast('Listening to the song – lyrics appear here in a few minutes'); } catch (e) { showToast((e as Error).message); }
          }}>Recognise automatically</button>}
        </div>
      )}
      {l && lines && lines.map((ln, i) => (
        <p key={i} class={'lyl' + (i === active ? ' on' : i < active ? ' past' : '')} onClick={() => player.seek(ln.t)}>{ln.text || '♪'}</p>
      ))}
      {l && !lines && l.text.split(/\r?\n/).map((ln, i) => <p key={i} class="lyp">{ln || '\u00a0'}</p>)}
      {l?.source === 'auto' && <p class="muted small lyauto">Recognised automatically – may contain mistakes. Edit to correct.</p>}
      {l && !l.synced && l.source !== 'auto' && !t.audiobook && (fitting === '' ? <p class="muted small lyauto">Fitting the lyrics to the song…</p> : <>
        {fitting && <p class="muted small lyauto">{fitting}</p>}
        <button class="link small" onClick={async () => { try { await account().alignLyrics(t.id); setFitting(''); showToast('Fitting the lyrics to the song – a few minutes'); } catch (e) { showToast((e as Error).message); } }}>Sync to the song</button></>)}
      {l && <button class="link small lyredit" onClick={() => (lyricsEditing.value = t)}>Edit lyrics</button>}
    </div>
  );
}

/** Fields for the server: nothing when the album has mixed recording types and the user left it alone. */
const liveFields = (c?: string) => c === 'mixed' || !c ? {} : { live: c !== 'studio', liveKind: c === 'official' || c === 'crowd' ? c : '' };
