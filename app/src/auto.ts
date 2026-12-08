// Android Auto bridge: pushes the library + now-playing to the native browser service and runs car commands.
import { effect } from '@preact/signals';
import { home, liked, player, playlists, trackById, tracks } from './store';
import type { Track } from './types';

const MAX = 150;
const slim = (t: Track) => ({ id: t.id, title: t.title, artist: t.artist, cover: t.cover ?? null });

export function library() {
  const byId = trackById.value;
  const pick = (ids: string[]) => ids.map((i) => byId.get(i)).filter(Boolean).slice(0, MAX).map((t) => slim(t!));
  const albums = new Map<string, Track[]>();
  for (const t of tracks.value) (albums.get(t.album) ?? albums.set(t.album, []).get(t.album)!).push(t);
  return {
    recent: pick(home.value?.recent ?? []),
    songs: tracks.value.slice(0, 300).map(slim),
    playlists: playlists.value.filter((p) => p.trackIds.length).map((p) => ({
      id: 'p:' + p.id, name: p.name, sub: `${p.trackIds.length} songs`, tracks: pick(p.trackIds),
    })),
    albums: [...albums.entries()].slice(0, 300).map(([name, l]) => ({
      id: 'a:' + name, name, sub: l[0].artist, cover: l.find((t) => t.cover)?.cover ?? null, tracks: l.slice(0, MAX).map(slim),
    })),
  };
}

/** The songs behind a car folder, so playing one song queues the rest of that folder. */
export function folderTracks(fid: string): Track[] {
  const byId = trackById.value;
  if (fid === 'home') return (home.value?.recent ?? []).map((i) => byId.get(i)).filter(Boolean) as Track[];
  if (fid === 'songs') return tracks.value;
  if (fid.startsWith('p:')) { const id = fid.slice(2); return (id === 'liked' ? [...liked.value] : playlists.value.find((p) => p.id === id)?.trackIds ?? []).map((i) => byId.get(i)).filter(Boolean) as Track[]; }
  if (fid.startsWith('a:')) return tracks.value.filter((t) => t.album === fid.slice(2));
  return [];
}

export async function startAuto() {
  const { registerPlugin } = await import('@capacitor/core');
  const Auto = registerPlugin<any>('Auto');

  Auto.addListener('command', (c: { action: string; id?: string; pos?: number }) => {
    if (c.action === 'play') { if (!player.playing.value) player.toggle(); }
    else if (c.action === 'pause') player.userPause();
    else if (c.action === 'next') player.next();
    else if (c.action === 'prev') player.prev();
    else if (c.action === 'seek') player.seek((c.pos ?? 0) / 1000);
    else if (c.action === 'playId' && c.id?.startsWith('t:')) {
      const [tid, fid] = c.id.slice(2).split('|');
      const list = folderTracks(fid);
      const i = list.findIndex((t) => t.id === tid);
      if (i >= 0) player.playList(list, i, fid.startsWith('p:') ? fid.slice(2) : null);
    } else if (c.action === 'search' && c.id) {
      const q = c.id.toLowerCase();
      const hits = tracks.value.filter((t) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(q));
      if (hits.length) player.playList(hits, 0);
    }
  });

  let timer = 0;
  effect(() => {
    const json = JSON.stringify(library());
    clearTimeout(timer);
    timer = window.setTimeout(() => Auto.setLibrary({ json }), 1500);
  });

  effect(() => {
    const t = player.current.value, playing = player.playing.value, dur = player.duration.value;
    if (!t) return;
    const pos = player.position.peek();
    Auto.setState({ title: t.title, artist: t.artist, album: t.album, cover: t.cover, playing, position: Math.round(pos * 1000), duration: Math.round(dur * 1000) });
  });
}
