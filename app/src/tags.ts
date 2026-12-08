import { parseFilename } from './util';

export interface FileTags {
  title: string;
  artist: string;
  artists: string[];
  album: string;
  year?: number;
  date?: string;
  genre?: string;
  trackNo?: number;
  discNo?: number;
  duration: number;
  cover?: string; // object URL
}

/**
 * Split a credit string into artists. Only splits on unambiguous separators
 * (feat./ft./featuring/with, ';', '/') — never on ',' or '&' since "Tyler, The Creator"
 * and "Earth, Wind & Fire" are single artists. Server applies the same rule.
 */
export function splitArtists(s: string): string[] {
  return s
    .split(/\s*(?:;|\/|\bfeat\.?\s|\bft\.?\s|\bfeaturing\s|\bwith\s)\s*/i)
    .map((x) => x.replace(/^[(\[]|[)\]]$/g, '').trim())
    .filter(Boolean);
}

/** Pulls "(feat. X)" credits out of a title. */
export function titleFeatures(title: string): { title: string; features: string[] } {
  const m = title.match(/\s*[(\[]\s*(?:feat\.?|ft\.?|featuring)\s+([^)\]]+)[)\]]\s*/i);
  return m ? { title, features: splitArtists(m[1]) } : { title, features: [] };
}

export async function readTags(file: File): Promise<FileTags> {
  const guess = parseFilename(file.name);
  const out: FileTags = { title: guess.title, artist: guess.artist, artists: [], album: '', duration: 0 };
  try {
    const { parseBlob, selectCover } = await import('music-metadata');
    const m = await parseBlob(file, { duration: true, skipPostHeaders: true });
    const c = m.common;
    if (c.title) out.title = c.title;
    const credited = c.artists?.length ? c.artists.flatMap(splitArtists) : c.artist ? splitArtists(c.artist) : [];
    if (credited.length) out.artists = credited;
    else if (guess.artist) out.artists = splitArtists(guess.artist);
    out.artist = out.artists[0] ?? guess.artist;
    for (const f of titleFeatures(out.title).features)
      if (!out.artists.some((a) => a.toLowerCase() === f.toLowerCase())) out.artists.push(f);
    out.album = c.album ?? '';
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
    out.artists = out.artist ? splitArtists(out.artist) : [];
  }
  return out;
}
