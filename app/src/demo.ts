import type { Playlist, Track } from './types';

// Pentatonic-ish melodies rendered to WAV so the app is fully usable without a server.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const DEFS: [string, string, string, number, number][] = [
  ['Morning Pulp', 'The Citruses', 'Zest', 220, 11],
  ['Cold Press', 'The Citruses', 'Zest', 261.63, 22],
  ['Pith & Peel', 'The Citruses', 'Zest', 196, 33],
  ['Orange Hour', 'Valencia', 'Golden State', 246.94, 44],
  ['Segments', 'Valencia', 'Golden State', 293.66, 55],
  ['Sunburst', 'Valencia', 'Golden State', 174.61, 66],
  ['Concentrate', 'Mango Tango', 'From Sugar', 329.63, 77],
  ['Squeeze', 'Mango Tango', 'From Sugar', 207.65, 88],
];
const COLORS = ['#F76707', '#C9677A', '#4caf98', '#8065ab', '#F2A541'];

function wav(seed: number, base: number, secs = 24): string {
  const sr = 22050;
  const n = sr * secs;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const noteLen = Math.floor(sr * 0.4);
  let freq = base;
  for (let i = 0; i < n; i++) {
    const k = i % noteLen;
    if (k === 0) freq = base * 2 ** (SCALE[Math.floor(rnd() * SCALE.length)] / 12);
    const env = Math.min(1, k / 300) * Math.exp(-k / (noteLen * 0.6));
    const t = i / sr;
    const x = Math.sin(2 * Math.PI * freq * t) * 0.6 + Math.sin(4 * Math.PI * freq * t) * 0.2;
    v.setInt16(44 + i * 2, x * env * 0.5 * 32767, true);
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function cover(i: number): string {
  const a = COLORS[i % COLORS.length];
  const b = COLORS[(i + 2) % COLORS.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="50" cy="50" r="${18 + (i % 3) * 6}" fill="rgba(255,255,255,.25)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

let cache: Track[] | null = null;
export function demoTracks(): Track[] {
  return (cache ??= DEFS.map(([title, artist, album, base, seed], i) => ({
    id: `demo-${i}`,
    title,
    artist,
    album,
    duration: 24,
    year: 2024,
    trackNo: (i % 3) + 1,
    cover: cover(Math.floor(i / 3) + (artist.length % 3)),
    url: wav(seed, base),
  })));
}
export function demoPlaylists(): Playlist[] {
  return [
    { id: 'liked', name: 'Liked Songs', trackIds: [] },
    { id: 'demo-mix', name: 'Demo Mix', trackIds: ['demo-0', 'demo-3', 'demo-6'] },
  ];
}
