export interface Track {
  id: string;
  title: string;
  artist: string;
  artists?: string[];
  producers?: string[];
  uploadedBy?: string;
  added?: number; // ms timestamp the file arrived
  album: string;
  duration: number; // seconds
  year?: number;
  date?: string;
  genre?: string;
  trackNo?: number;
  discNo?: number;
  cover?: string;
  url: string;
  lufs?: number;
  mime?: string;
  live?: boolean; // live version (otherwise a normal studio song)
  audiobook?: boolean; // Audiobook: remembers where you stopped, no crossfade, kept out of the music lists
  rev?: number;
}

export type TransitionStyle = 'fade';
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
  | { name: 'audiobooks' }
  | { name: 'search' }
  | { name: 'upload'; artist?: string }
  | { name: 'settings' }
  | { name: 'dupes' }
  | { name: 'autolyrics' }
  | { name: 'collection'; kind: 'album' | 'artist' | 'playlist'; key: string };

export interface Lyrics { text: string; synced: boolean; source: string }

export interface UploadMeta {
  live?: boolean;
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
