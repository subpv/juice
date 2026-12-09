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
  liveKind?: 'official' | 'crowd'; // for live versions: official recording (green) or crowd recording (red)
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
  liveKind?: string;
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

/** The four choices for a song's recording type. */
export type LiveChoice = 'studio' | 'live' | 'official' | 'crowd';
export const liveChoice = (t: { live?: boolean; liveKind?: string }): LiveChoice => !t.live ? 'studio' : t.liveKind === 'official' ? 'official' : t.liveKind === 'crowd' ? 'crowd' : 'live';
/** What the server stores: 0 studio, 1 live, 2 live official, 3 live crowd. */
export const liveCode = (live?: boolean, kind?: string) => !live ? '0' : kind === 'official' ? '2' : kind === 'crowd' ? '3' : '1';
export const LIVE_OPTIONS: [LiveChoice, string][] = [['studio', 'Normal song'], ['official', 'Live · official recording'], ['crowd', 'Live · crowd recording']];

/** The yearly look-back from /api/wrapped (only filled in December). */
export interface Wrapped {
  available: boolean; year?: number; daysLeft?: number; plays?: number; minutes?: number; songs?: number; artists?: number; daysListened?: number; streak?: number;
  topSongs?: { id: string; n: number }[];
  topArtists?: { name: string; n: number; trackId?: string }[];
  topAlbums?: { name: string; n: number; artist?: string; trackId?: string }[];
  topGenres?: { name: string; n: number; pct: number }[];
  busiestDay?: { date: string; plays: number } | null;
  partOfDay?: { name: string; pct: number } | null;
  first?: { id: string; at: number } | null;
}
