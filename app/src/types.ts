export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  year?: number;
  trackNo?: number;
  cover?: string; // absolute URL or data URL
  url: string; // absolute streaming URL
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
}

export type Repeat = 'off' | 'all' | 'one';
export type View =
  | { name: 'songs' }
  | { name: 'albums' }
  | { name: 'artists' }
  | { name: 'playlists' }
  | { name: 'search' }
  | { name: 'settings' }
  | { name: 'collection'; kind: 'album' | 'artist' | 'playlist'; key: string };
