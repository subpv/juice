import type { Track } from './types';
export const fmt = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};
export function groupBy(tracks: Track[], key: 'album' | 'artist') {
  const m = new Map<string, Track[]>();
  for (const t of tracks) (m.get(t[key] || 'Unknown') ?? m.set(t[key] || 'Unknown', []).get(t[key] || 'Unknown')!).push(t);
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
export const byTrackNo = (a: Track, b: Track) => (a.trackNo ?? 0) - (b.trackNo ?? 0) || a.title.localeCompare(b.title);

/** Canonical key so "Juice WRLD", "juice wrld" and "Juice  Wrld " are one artist. Server uses the same rule. */
export const artistKey = (n: string) =>
  n.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^the\s+/, '').replace(/[^\p{L}\p{N}]+/gu, '');

// producers count as artists too: they get their own page with the songs they produced
const creditedArtists = (t: Track) => [...(t.artists?.length ? t.artists : [t.artist]), ...(t.producers ?? [])].filter(Boolean);

export function artistIndex(tracks: Track[]) {
  const m = new Map<string, { names: Map<string, number>; tracks: Track[] }>();
  for (const t of tracks)
    for (const n of creditedArtists(t)) {
      const k = artistKey(n) || 'unknown';
      const e = m.get(k) ?? m.set(k, { names: new Map(), tracks: [] }).get(k)!;
      e.names.set(n, (e.names.get(n) ?? 0) + 1);
      if (!e.tracks.includes(t)) e.tracks.push(t);
    }
  return [...m.entries()]
    .map(([key, e]) => ({ key, name: [...e.names.entries()].sort((a, b) => b[1] - a[1] || Number(b[0] !== b[0].toLowerCase()) - Number(a[0] !== a[0].toLowerCase()))[0][0], tracks: e.tracks }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function parseFilename(name: string) {
  const base = name.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').trim();
  const m = base.match(/^(.+?)\s+-\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : { artist: '', title: base };
}

export const fmtLong = (s: number) => {
  const m = Math.round(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${Math.max(1, m)} min`;
};

export const songCount = (n: number) => `${n} song${n === 1 ? '' : 's'}`;

/** Line under a song title: the artists, then the producers ("Juice WRLD, Max Chris"). */
export const credits = (t: Track) => {
  const seen = new Set<string>(); const out: string[] = [];
  for (const n of [...(t.artists?.length ? t.artists : [t.artist]), ...(t.producers ?? [])]) { const k = artistKey(n); if (n && !seen.has(k)) { seen.add(k); out.push(n); } }
  return out.join(', ');
};
