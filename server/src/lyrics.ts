// Turning whisper's raw output into lyrics lines: break where the music plays alone, drop junk, snap line starts to the beat.
// Pure functions (no server state) so they can be tested on their own.

export interface Line { t: number; text: string; hard?: boolean } // hard: a "♪" (music only) follows – never join with the next line

const secs = (s: string) => { const [m, x] = s.split(':'); return Number(m) * 60 + Number(x); };
export const fmtT = (t: number) => {
  const cs = Math.max(0, Math.round(t * 100)), m = Math.floor(cs / 6000), s = (cs % 6000) / 100;
  return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
};
export const toLrc = (l: Line[]) => l.map((x) => `[${fmtT(x.t)}] ${x.text}`).join('\n');
export const parseLrc = (lrc: string) => lrc.split(/\r?\n/).flatMap((raw) => {
  const m = raw.match(/^\[(\d+:\d{2}(?:\.\d+)?)\]\s*(.*)$/);
  return m ? [{ t: secs(m[1]), text: m[2] }] : [];
});

/**
 * whisper (-ml 1) writes one word per LRC line with its own start time. Lines are built from them:
 * a "♪" (it marks music without singing) or a pause ends a line, so a line change falls where the voice really stops.
 */
export function wordsToLines(raw: string): Line[] {
  const lines: Line[] = [];
  let cur: (Line & { last: number; lastLen: number }) | null = null;
  const flush = (hard: boolean) => {
    if (cur) { lines.push({ t: cur.t, text: cur.text, hard }); cur = null; }
    else if (hard && lines.length) lines[lines.length - 1].hard = true;
  };
  for (const tk of parseLrc(raw)) {
    const text = tk.text.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    if (/^[[(].*[\])]$/.test(text)) { flush(true); continue; } // [Music], (applause) …
    text.split(/[♪♫]+/).forEach((part, i) => {
      if (i > 0) flush(true);
      const w = part.trim();
      if (!w) return;
      if (cur) {
        const gap = tk.t - cur.last - (0.25 + 0.06 * cur.lastLen); // silence beyond the time the previous word needs
        if (gap > 0.9 || cur.text.length + 1 + w.length > 56) flush(false);
      }
      if (cur) cur.text += /^[,.!?;:…'")\]]+$/.test(w) ? w : ' ' + w;
      else cur = { t: tk.t, text: w, last: tk.t, lastLen: w.length };
      if (cur) { cur.last = tk.t; cur.lastLen = w.length; }
    });
  }
  flush(false);
  return lines;
}

/** No "thanks for watching", no lines of only punctuation, no endless loops (a real song repeats a line a few times: only the 6th identical one in a row goes). */
export function cleanLines(lines: Line[]): Line[] {
  const out: Line[] = [];
  for (const l of lines) {
    const text = l.text.replace(/\s+/g, ' ').trim();
    if (!text || /^[\s.,\-–!?]+$/.test(text)) continue;
    if (/thanks for watching|subtitles? by|untertitel|amara\.org|www\.|https?:/i.test(text)) continue;
    const n = out.length;
    if (n >= 5 && [1, 2, 3, 4, 5].every((k) => out[n - k].text === text)) continue;
    out.push({ ...l, text });
  }
  return out;
}

/** Orphan words ("yeah", "oh") or lines shown for about a second make the lyrics flicker: join them with the line that follows – but never across a music-only break. */
export function mergeShortLines(lines: Line[]): Line[] {
  const out = lines.map((l) => ({ ...l }));
  for (let i = 0; i < out.length - 1;) {
    const a = out[i], b = out[i + 1], gap = b.t - a.t;
    const short = a.text.split(' ').length <= 2 || a.text.length < 12;
    const merged = a.text.length + 1 + b.text.length;
    if (!a.hard && ((short && gap < 3) || gap < 1.3) && merged <= 70) { a.text += ' ' + b.text; a.hard = b.hard; out.splice(i + 1, 1); }
    else i++;
  }
  return out;
}

// ---- beat --------------------------------------------------------------------------------------
export interface Beats { phase: number; step: number; bpm: number; strength: number } // seconds; step = one beat

/** Tempo and beat positions from a 16 kHz mono 16-bit WAV (the file whisper listens to anyway). null when there is no clear steady beat. */
export function beatGrid(wav: Buffer): Beats | null {
  let off = 12, at = -1, len = 0;
  while (off + 8 <= wav.length) {
    const id = wav.toString('ascii', off, off + 4), n = wav.readUInt32LE(off + 4);
    if (id === 'data') { at = off + 8; len = Math.min(n, wav.length - at); break; }
    off += 8 + n + (n & 1);
  }
  if (at < 0) return null;
  const HOP = 160, frames = Math.floor(len / 2 / HOP); // 10 ms frames
  if (frames < 800) return null;
  const low = new Float64Array(frames), full = new Float64Array(frames);
  let y = 0;
  for (let f = 0; f < frames; f++) {
    let sl = 0, sf = 0;
    for (let i = 0; i < HOP; i++) {
      const x = wav.readInt16LE(at + 2 * (f * HOP + i)) / 32768;
      y += 0.0785 * (x - y); // one-pole low-pass around 200 Hz: the kick
      sl += y * y; sf += x * x;
    }
    low[f] = Math.log(sl + 1e-7); full[f] = Math.log(sf + 1e-7);
  }
  const raw = new Float64Array(frames);
  for (let f = 1; f < frames; f++) raw[f] = Math.max(0, low[f] - low[f - 1]) + 0.6 * Math.max(0, full[f] - full[f - 1]);
  const avg = (a: Float64Array, w: number) => { const o = new Float64Array(a.length), c = new Float64Array(a.length + 1); for (let i = 0; i < a.length; i++) c[i + 1] = c[i] + a[i]; for (let i = 0; i < a.length; i++) { const lo = Math.max(0, i - w), hi = Math.min(a.length, i + w + 1); o[i] = (c[hi] - c[lo]) / (hi - lo); } return o; };
  const sm = avg(raw, 1), loc = avg(raw, 25);
  const o = new Float64Array(frames);
  for (let f = 0; f < frames; f++) o[f] = Math.max(0, sm[f] - loc[f]);
  const LMIN = 33, LMAX = 100; // 180 … 60 BPM
  const r: number[] = [];
  for (let lag = 0; lag <= LMAX + 1; lag++) { let s = 0; for (let f = 0; f + lag < frames; f++) s += o[f] * o[f + lag]; r[lag] = s / (frames - lag); }
  let best = -1, bestScore = 0, sum = 0;
  for (let lag = LMIN; lag <= LMAX; lag++) {
    sum += r[lag];
    const bpm = 6000 / lag, w = Math.exp(-0.5 * (Math.log2(bpm / 100) / 0.9) ** 2); // people's tempos cluster around 100
    if (r[lag] * w > bestScore) { bestScore = r[lag] * w; best = lag; }
  }
  if (best < 0 || best <= LMIN || best >= LMAX) return null;
  const strength = r[best] / (sum / (LMAX - LMIN + 1));
  if (strength < 1.8) return null; // no steady beat: leave the timing as it is
  const d = r[best - 1] - 2 * r[best] + r[best + 1];
  const P = d < 0 ? best + 0.5 * (r[best - 1] - r[best + 1]) / d : best;
  let phase = 0, ps = -1;
  for (let p = 0; p < Math.ceil(P); p++) { let s = 0; for (let k = 0; p + k * P < frames - 1; k++) s += o[Math.round(p + k * P)]; if (s > ps) { ps = s; phase = p; } }
  return { phase: phase / 100, step: P / 100, bpm: 6000 / P, strength };
}

/** Rappers start on the beat (or the half beat): pull a start time to the nearest grid point if it is already close. Never reorders lines. */
export function snapToBeats(lines: Line[], g: Beats, tol = 0.12) {
  const half = g.step / 2;
  let prev = -1;
  for (const l of lines) {
    const gt = g.phase + Math.round((l.t - g.phase) / half) * half;
    if (Math.abs(gt - l.t) <= tol && gt > prev + 0.05) l.t = Math.max(0, gt);
    prev = l.t;
  }
}

export function finishRecognised(raw: string, grid: Beats | null): string | null {
  const lines = mergeShortLines(cleanLines(wordsToLines(raw)));
  if (grid) snapToBeats(lines, grid);
  return lines.length >= 4 ? toLrc(lines) : null;
}

/** Texts recognised before the "♪" handling have notes inside lines: cut there and spread the times over the line's length (a rough guess; recognising again gives exact ones). */
export function splitNotes(lrc: string): string {
  const src = parseLrc(lrc);
  if (!src.some((l) => /[♪♫]/.test(l.text))) return lrc;
  const out: Line[] = [];
  src.forEach((l, i) => {
    const parts = l.text.split(/[♪♫]+/).map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = src[i + 1]?.t ?? l.t + 4, span = Math.max(0.5, Math.min(next - l.t, 8));
    const total = parts.reduce((a, p) => a + p.length + 1, 0);
    let acc = 0;
    for (const p of parts) { out.push({ t: l.t + (span * acc) / total, text: p }); acc += p.length + 1; }
  });
  return toLrc(out);
}

// ---- fit pasted lyrics onto the audio ----------------------------------------------------------
export interface Word { t: number; w: string }
const normWord = (w: string) => w.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

/** whisper's word-per-line LRC → plain list of (time, normalised word). */
export function recognisedWords(raw: string): Word[] {
  const out: Word[] = [];
  for (const tk of parseLrc(raw)) {
    if (/^\s*[[(].*[\])]\s*$/.test(tk.text)) continue;
    for (const piece of tk.text.split(/[♪♫\s]+/)) { const w = normWord(piece); if (w) out.push({ t: tk.t, w }); }
  }
  return out;
}

const lev = (a: string, b: string) => {
  const d: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
  return d[b.length];
};
const sim = (a: string, b: string) => {
  if (a === b) return 1;
  if (Math.min(a.length, b.length) < 3) return 0;
  return 1 - lev(a, b) / Math.max(a.length, b.length) >= 0.72 ? 0.6 : 0; // misheard by a letter or two still counts
};

/**
 * Lays the user's own lines (kept exactly as written) over what whisper heard: every word of the text is matched in order to a heard word
 * (global alignment, so a missed or invented word doesn't throw the rest off). A line starts where its first matched word starts.
 * null if too little matches – then it is probably the wrong text for this song.
 */
export function alignText(text: string, heard: Word[]): Line[] | null {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^[[(].*[\])]$/.test(l)); // section headers like [Chorus] go
  const pw: { w: string; line: number; pos: number }[] = [];
  lines.forEach((l, li) => { let pos = 0; for (const piece of l.split(/\s+/)) { const w = normWord(piece); if (w) pw.push({ w, line: li, pos: pos++ }); } });
  const n = pw.length, m = heard.length;
  if (n < 4 || m < 4) return null;
  const W = m + 1, S = new Float32Array((n + 1) * W), B = new Uint8Array((n + 1) * W); // B: 1 diagonal, 2 skip text word, 3 skip heard word
  for (let i = 1; i <= n; i++) { S[i * W] = S[(i - 1) * W] - 0.5; B[i * W] = 2; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const s = sim(pw[i - 1].w, heard[j - 1].w);
    const diag = S[(i - 1) * W + j - 1] + (s ? 2 * s : -1), up = S[(i - 1) * W + j] - 0.5, left = S[i * W + j - 1] - 0.3;
    const best = Math.max(diag, up, left);
    S[i * W + j] = best; B[i * W + j] = best === diag ? 1 : best === up ? 2 : 3;
  }
  let j = 0, bs = -Infinity; // the text must be used completely, but may start and end anywhere in what was heard
  for (let c = 0; c <= m; c++) if (S[n * W + c] > bs) { bs = S[n * W + c]; j = c; }
  const at = new Array<number>(n).fill(-1);
  for (let i = n; i > 0 && j >= 0;) {
    const b = B[i * W + j];
    if (i > 0 && j > 0 && b === 1) { if (sim(pw[i - 1].w, heard[j - 1].w)) at[i - 1] = j - 1; i--; j--; }
    else if (b === 2 || j === 0) i--;
    else j--;
  }
  const matched = at.filter((x) => x >= 0).length;
  if (matched < 0.35 * n) return null;
  const start: (number | null)[] = lines.map(() => null);
  pw.forEach((p, k) => { if (at[k] >= 0 && start[p.line] === null) start[p.line] = Math.max(0, heard[at[k]].t - p.pos * 0.35); });
  const known = start.map((t, i) => (t === null ? -1 : i)).filter((i) => i >= 0);
  const words = lines.map((l) => Math.max(1, l.split(/\s+/).length));
  const t: number[] = start.map((v) => v ?? NaN);
  for (let i = 0; i < t.length; i++) {
    if (!Number.isNaN(t[i])) continue;
    const prev = known.filter((k) => k < i).pop(), next = known.find((k) => k > i);
    if (prev !== undefined && next !== undefined) {
      let before = 0, total = 0;
      for (let k = prev; k < next; k++) { total += words[k]; if (k < i) before += words[k]; }
      t[i] = (start[prev] as number) + ((start[next] as number) - (start[prev] as number)) * (before / total);
    } else if (prev !== undefined) { let d = 0; for (let k = prev; k < i; k++) d += words[k]; t[i] = (start[prev] as number) + d * 0.4; }
    else { let d = 0; for (let k = i; k < (next as number); k++) d += words[k]; t[i] = Math.max(0, (start[next as number] as number) - d * 0.4); }
  }
  for (let i = 1; i < t.length; i++) if (t[i] <= t[i - 1]) t[i] = t[i - 1] + 0.01; // keep the order
  return lines.map((text, i) => ({ t: t[i], text }));
}
