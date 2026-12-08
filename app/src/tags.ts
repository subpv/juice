import { cleanTags, splitArtists } from './clean';
export { splitArtists };

export interface FileTags {
  title: string;
  artist: string;
  artists: string[];
  producers: string[];
  album: string;
  year?: number;
  date?: string;
  genre?: string;
  trackNo?: number;
  discNo?: number;
  duration: number;
  cover?: string; // object URL
}

export async function readTags(file: File): Promise<FileTags> {
  const out: FileTags = { title: '', artist: '', artists: [], producers: [], album: '', duration: 0 };
  let raw: Parameters<typeof cleanTags>[0] = { filename: file.name };
  try {
    const { parseBlob, selectCover } = await import('music-metadata');
    const m = await parseBlob(file, { duration: true, skipPostHeaders: true });
    const c = m.common;
    raw = { filename: file.name, title: c.title, artist: c.artist, artists: c.artists, album: c.album };
    out.genre = c.genres?.[0];
    out.year = c.year;
    out.date = c.date ?? (c.year ? String(c.year) : undefined);
    out.trackNo = c.trackNumber ?? undefined;
    out.discNo = c.discNumber ?? undefined;
    out.duration = m.format.duration ?? 0;
    const pic = selectCover(c.picture);
    if (pic) out.cover = URL.createObjectURL(new Blob([pic.data as BlobPart], { type: pic.format }));
  } catch {
    // unreadable tags: fall back to the file name
  }
  return { ...out, ...cleanTags(raw) };
}
