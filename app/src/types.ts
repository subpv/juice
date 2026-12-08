export interface Track {
  id: string;
  title: string;
  artist: string; // primary credited artist (display)
  artists?: string[]; // all credited artists (incl. features)
  uploadedBy?: string;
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
  | { name: 'upload'; artist?: string }
  | { name: 'settings' }
  | { name: 'collection'; kind: 'album' | 'artist' | 'playlist'; key: string };

export interface UploadMeta {
  title: string;
  artist: string;
  album: string;
}
