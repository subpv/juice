export interface Track {
  id: string;
  title: string;
  artist: string; // primary credited artist (display)
  artists?: string[]; // all credited artists (incl. features)
  producers?: string[];
  uploadedBy?: string;
  added?: number; // ms timestamp the file arrived
  album: string;
  duration: number; // seconds
  year?: number;
  date?: string; // full release date as tagged (YYYY or YYYY-MM-DD)
  genre?: string;
  trackNo?: number;
  discNo?: number;
  cover?: string; // absolute URL or data URL
  url: string; // absolute streaming URL
  lufs?: number; // measured loudness, used for volume normalisation
  rev?: number; // set once tags/cover were edited
}

export type TransitionStyle = 'fade' | 'filter' | 'echo';
/** DJ-style change from one song to the next inside a playlist. No transition = the app-wide crossfade setting. */
export interface Transition { style: TransitionStyle; secs: number }

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  transition?: Transition;
}

export type Repeat = 'off' | 'all' | 'one';
export type View =
  | { name: 'home' }
  | { name: 'songs' }
  | { name: 'albums' }
  | { name: 'artists' }
  | { name: 'playlists' }
  | { name: 'search' }
  | { name: 'upload'; artist?: string }
  | { name: 'settings' }
  | { name: 'dupes' }
  | { name: 'carpreview' }
  | { name: 'collection'; kind: 'album' | 'artist' | 'playlist'; key: string };

export interface Lyrics { text: string; synced: boolean; source: string }

export interface UploadMeta {
  title: string;
  artist: string;
  artists?: string[];
  producers?: string[];
  album: string;
  year?: number;
  date?: string;
  genre?: string;
  trackNo?: number;
  discNo?: number;
}
