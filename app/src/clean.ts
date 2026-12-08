// Pure tag clean-up shared by the app and (later) the server. No DOM / no imports from the UI.
import { artistKey } from './util';

export interface RawTags { title?: string; artist?: string; artists?: string[]; album?: string; filename: string }
export interface CleanTags { title: string; artist: string; artists: string[]; producers: string[]; album: string }

const PROD = /[(\[]\s*(?:prod(?:uced)?\.?(?:\s*by)?)\s*:?\s*([^)\]]+)[)\]]/i;
const PROD_TAIL = /\s+prod(?:uced)?\.?(?:\s*by)?\s+(.+)$/i; // "Song Prod. A x B" without brackets
const PROD_ONLY = /^\s*prod(?:uced)?\.?(?:\s*by)?\s*:?\s*(.*)$/i;
const NOISE = /\s*[(\[]\s*(?:official\s*(?:music\s*)?(?:video|audio|lyric\s*video)?|audio|lyrics?|lyric\s*video|visuali[sz]er|hq|hd)\s*[)\]]/gi;

const stem = (n: string) => n.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').trim();
const splitProducers = (s: string) => s.split(/\s+x\s+|\s*[,&+]\s*|\s+and\s+/i).map((x) => x.trim()).filter(Boolean);

/** Only unambiguous separators: never ',' or '&' ("Tyler, The Creator", "Earth, Wind & Fire"). */
export function splitArtists(s: string): string[] {
  return s
    .split(/\s*(?:;|\/|\bfeat\.?\s|\bft\.?\s|\bfeaturing\s|\bwith\s)\s*/i)
    .map((x) => x.replace(/^[(\[]|[)\]]$/g, '').trim())
    .filter(Boolean);
}

function stripCredits(s: string) {
  let producers: string[] = [];
  const m = s.match(PROD);
  if (m) producers = splitProducers(m[1]);
  else {
    const t = s.match(PROD_TAIL);
    if (t) { producers = splitProducers(t[1]); s = s.replace(PROD_TAIL, ''); }
  }
  return { text: s.replace(PROD, '').replace(NOISE, '').replace(/\s{2,}/g, ' ').trim(), producers };
}

function dashSplit(s: string) {
  const m = s.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  return m ? { artist: m[1].trim(), title: m[2].trim() } : null;
}

export function cleanTags(raw: RawTags): CleanTags {
  const file = stripCredits(stem(raw.filename));
  const fileSplit = dashSplit(file.text);
  let producers = file.producers;

  let title = stripCredits(raw.title ?? '');
  producers = producers.length ? producers : title.producers;

  // "Prod.MaxChris, Stark" in the artist tag is a producer credit, not the artist.
  let tagArtists = raw.artists?.length ? raw.artists : raw.artist ? [raw.artist] : [];
  const prodTag = tagArtists.find((a) => PROD_ONLY.test(a));
  if (prodTag) {
    if (!producers.length) producers = splitProducers(prodTag.replace(PROD_ONLY, '$1'));
    tagArtists = tagArtists.filter((a) => !PROD_ONLY.test(a));
  }
  let artistStr = tagArtists.length ? tagArtists.flatMap(splitArtists) : [];

  // "Artist - Title" stuffed into the title tag (YouTube rips).
  let t = title.text;
  const ts = dashSplit(t);
  if (ts && (!artistStr.length || artistKey(ts.artist) === artistKey(artistStr[0]))) {
    if (!artistStr.length) artistStr = splitArtists(ts.artist);
    t = ts.title;
  }
  if (!t) t = fileSplit?.title ?? file.text;
  if (!artistStr.length && fileSplit) artistStr = splitArtists(fileSplit.artist);

  // "(feat. X)" in the title adds credits.
  const fm = t.match(/\s*[(\[]\s*(?:feat\.?|ft\.?|featuring)\s+([^)\]]+)[)\]]\s*/i);
  if (fm) for (const f of splitArtists(fm[1])) if (!artistStr.some((a) => artistKey(a) === artistKey(f))) artistStr.push(f);

  return { title: t, artist: artistStr[0] ?? '', artists: artistStr, producers, album: (raw.album ?? '').trim() };
}
