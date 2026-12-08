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
