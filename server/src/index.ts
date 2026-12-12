import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { execFile } from 'node:child_process';
import { alignText, beatGrid, finishRecognised, recognisedWords, snapToBeats, splitNotes, toLrc, type Beats } from './lyrics';
import { DatabaseSync } from 'node:sqlite';
import Busboy from 'busboy';
import { parseFile, selectCover } from 'music-metadata';
import { cleanTags } from '../../app/src/clean';
import { artistKey } from '../../app/src/util';

// ---- config ---------------------------------------------------------------
const PORT = Number(process.env.PORT ?? 8080);
const MUSIC = path.resolve(process.env.JUICE_MUSIC_DIR ?? '/music');
const DATA = path.resolve(process.env.JUICE_DATA_DIR ?? '/data');
const WEB = path.resolve(process.env.JUICE_WEB_DIR ?? './web');
// Unlimited unless JUICE_MAX_UPLOAD_MB is set to a positive number.
const MAX_UPLOAD = Number(process.env.JUICE_MAX_UPLOAD_MB) > 0 ? Number(process.env.JUICE_MAX_UPLOAD_MB) * 1024 * 1024 : Infinity;
const TOKEN_TTL = 180 * 24 * 3600 * 1000;
const AUDIO = new Set(['.mp3', '.flac', '.m4a', '.aac', '.ogg', '.oga', '.opus', '.wav', '.wma', '.aif', '.aiff', '.alac']);
const MIME: Record<string, string> = {
  '.mp3': 'audio/mpeg', '.flac': 'audio/flac', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav', '.wma': 'audio/x-ms-wma', '.aif': 'audio/aiff', '.aiff': 'audio/aiff',
};

// "name:password;name2:password2"
const USERS = new Map<string, Buffer>();
for (const e of (process.env.JUICE_USERS ?? '').split(';').map((s) => s.trim()).filter(Boolean)) {
  const i = e.indexOf(':');
  if (i > 0) USERS.set(e.slice(0, i).toLowerCase(), crypto.createHash('sha256').update(e.slice(i + 1)).digest());
}
// Sign-up is only possible with this code (JUICE_INVITE_CODE). Unset = sign-up disabled.
const INVITE = process.env.JUICE_INVITE_CODE ?? '';
// Hard cap on accounts (env users + signed-up users). Even a leaked invite code can't create more.
const MAX_USERS = Number(process.env.JUICE_MAX_USERS) > 0 ? Number(process.env.JUICE_MAX_USERS) : 5;
// Single sign-on (OpenID Connect, e.g. Authentik). When set, passwords and sign-up are switched off: the provider decides who gets in.
const OIDC_ISSUER = (process.env.JUICE_OIDC_ISSUER ?? '').trim().replace(/\/+$/, '');
const OIDC_ID = (process.env.JUICE_OIDC_CLIENT_ID ?? '').trim();
const OIDC_SECRET = (process.env.JUICE_OIDC_CLIENT_SECRET ?? '').trim(); // optional: a public client with PKCE works without it
const OIDC_NAME = process.env.JUICE_OIDC_NAME || 'Authentik';
const OIDC_ON = !!(OIDC_ISSUER && OIDC_ID);
const PUBLIC_URL = (process.env.JUICE_PUBLIC_URL ?? '').trim().replace(/\/+$/, ''); // e.g. https://juice.maidev.dk (else taken from the request)
if (!USERS.size && !INVITE && !OIDC_ON) {
  console.error('No users configured. Set JUICE_USERS="name:password", JUICE_INVITE_CODE and/or JUICE_OIDC_ISSUER + JUICE_OIDC_CLIENT_ID.');
  process.exit(1);
}

fs.mkdirSync(MUSIC, { recursive: true });
fs.mkdirSync(path.join(DATA, 'covers'), { recursive: true });
fs.mkdirSync(path.join(DATA, 'artists'), { recursive: true });
fs.mkdirSync(path.join(MUSIC, '.juice-tmp'), { recursive: true });

// ---- db -------------------------------------------------------------------
const db = new DatabaseSync(path.join(DATA, 'juice.db'));
db.exec(`
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS tracks(
  id TEXT PRIMARY KEY, path TEXT UNIQUE NOT NULL, mtime INTEGER, size INTEGER,
  title TEXT, artist TEXT, artists TEXT, producers TEXT, album TEXT,
  year INTEGER, date TEXT, genre TEXT, trackNo INTEGER, discNo INTEGER,
  duration REAL, hasCover INTEGER DEFAULT 0, uploadedBy TEXT, edited INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt TEXT, hash TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS feedback(id INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT, kind TEXT, text TEXT, meta TEXT, created INTEGER, issue TEXT);
CREATE TABLE IF NOT EXISTS artist_images(key TEXT PRIMARY KEY, ext TEXT, rev INTEGER);
CREATE TABLE IF NOT EXISTS lyrics(trackId TEXT PRIMARY KEY, text TEXT, synced INTEGER, source TEXT);
CREATE TABLE IF NOT EXISTS plays(id INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT, trackId TEXT, at INTEGER);
CREATE INDEX IF NOT EXISTS plays_user ON plays(user, at);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS playlists(user TEXT, id TEXT, name TEXT, trackIds TEXT, PRIMARY KEY(user, id));
CREATE TABLE IF NOT EXISTS positions(user TEXT, trackId TEXT, pos REAL, at INTEGER, PRIMARY KEY(user, trackId));
`);

try { db.exec('ALTER TABLE tracks ADD COLUMN sha TEXT'); } catch { /* column exists */ }
try { db.exec('ALTER TABLE playlists ADD COLUMN transition TEXT'); } catch { /* column exists */ }
try { db.exec('ALTER TABLE tracks ADD COLUMN audiobook INTEGER DEFAULT 0'); } catch { /* column exists */ }
try { db.exec('ALTER TABLE tracks ADD COLUMN live INTEGER'); } catch { /* column exists */ } // NULL = not decided yet, 0 = studio, 1 = live, 2 = live (official recording), 3 = live (crowd recording)
try { db.exec('ALTER TABLE tracks ADD COLUMN asrTried INTEGER'); } catch { /* column exists */ }
for (const c of ['lufs REAL', 'lufsTried INTEGER']) try { db.exec(`ALTER TABLE tracks ADD COLUMN ${c}`); } catch { /* column exists */ }
for (const c of ['secs REAL', 'pkey TEXT']) try { db.exec(`ALTER TABLE plays ADD COLUMN ${c}`); } catch { /* column exists */ } // secs = really listened (NULL: older apps, the song's length is used)
try { db.exec('CREATE INDEX IF NOT EXISTS plays_key ON plays(user, pkey)'); } catch { /* ignore */ }
for (const c of ['device TEXT', 'ip TEXT', 'seen INTEGER']) try { db.exec(`ALTER TABLE sessions ADD COLUMN ${c}`); } catch { /* column exists */ }

type Row = Record<string, any>;
const all = (sql: string, ...p: any[]) => db.prepare(sql).all(...p) as Row[];
const get = (sql: string, ...p: any[]) => db.prepare(sql).get(...p) as Row | undefined;
const run = (sql: string, ...p: any[]) => db.prepare(sql).run(...p);

// ---- artists --------------------------------------------------------------
let artistMap: Map<string, string> | null = null; // canonical key -> best spelling
function artists() {
  if (artistMap) return artistMap;
  const counts = new Map<string, Map<string, number>>();
  for (const r of all('SELECT artists, artist FROM tracks'))
    for (const n of (JSON.parse(r.artists ?? '[]') as string[]).concat(r.artist ? [r.artist] : [])) {
      const k = artistKey(n);
      const m = counts.get(k) ?? counts.set(k, new Map()).get(k)!;
      m.set(n, (m.get(n) ?? 0) + 1);
    }
  artistMap = new Map(
    [...counts].map(([k, m]) => [
      k,
      [...m].sort((a, b) => b[1] - a[1] || Number(b[0] !== b[0].toLowerCase()) - Number(a[0] !== a[0].toLowerCase()))[0][0],
    ]),
  );
  return artistMap;
}
const canon = (n: string) => artists().get(artistKey(n)) ?? n;

// ---- indexing -------------------------------------------------------------
const idFor = (rel: string) => crypto.createHash('sha1').update(rel).digest('hex').slice(0, 16);
const imageIn = (dir: string) =>
  ['cover', 'folder', 'front', 'album'].flatMap((n) => ['.jpg', '.jpeg', '.png'].map((e) => path.join(dir, n + e))).find((f) => fs.existsSync(f));

interface Overrides { title?: string; artist?: string; artists?: string[]; producers?: string[]; album?: string; year?: number; date?: string; genre?: string; trackNo?: number; discNo?: number }

async function readMeta(abs: string, ov: Overrides = {}, origName = path.basename(abs)) {
  const m = await parseFile(abs, { duration: true, skipPostHeaders: true });
  const c = m.common;
  const clean = cleanTags({ filename: origName, title: c.title, artist: c.artist, artists: c.artists, album: c.album });
  // Untagged files in an "Artist/Album/Song.mp3" tree: use the folder names.
  const parts = path.relative(MUSIC, abs).split(path.sep);
  if (!clean.artists.length && !ov.artist && !ov.artists?.length && parts.length >= 2 && parts[0] !== '.juice-tmp') {
    clean.artists = [parts[0]];
    if (!clean.album && parts.length >= 3) clean.album = parts[1];
  }
  const artistList = (ov.artists?.length ? ov.artists : clean.artists).map(canon);
  const artist = canon(ov.artist || artistList[0] || '') || 'Unknown Artist';
  if (!artistList.length) artistList.push(artist);
  artistList[0] = artist;
  const date = ov.date || c.date || (c.year ? String(c.year) : undefined);
  return {
    title: ov.title || clean.title || path.basename(origName, path.extname(origName)),
    artist, artists: [...new Set(artistList)],
    producers: ov.producers?.length ? ov.producers : clean.producers,
    album: ov.album || clean.album || 'Singles',
    year: ov.year ?? c.year ?? (date ? parseInt(date) || undefined : undefined), date,
    genre: ov.genre || c.genres?.[0],
    trackNo: ov.trackNo ?? c.trackNumber ?? undefined, discNo: ov.discNo ?? c.discNumber ?? undefined,
    duration: m.format.duration ?? 0,
    hasCover: selectCover(c.picture) || imageIn(path.dirname(abs)) ? 1 : 0,
  };
}

async function indexFile(abs: string, uploadedBy: string | null = null, ov: Overrides = {}) {
  const rel = path.relative(MUSIC, abs);
  const st = await fsp.stat(abs);
  const x = await readMeta(abs, ov);
  const id = idFor(rel);
  run(
    `INSERT INTO tracks(id,path,mtime,size,title,artist,artists,producers,album,year,date,genre,trackNo,discNo,duration,hasCover,uploadedBy)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(path) DO UPDATE SET mtime=excluded.mtime,size=excluded.size,title=excluded.title,artist=excluded.artist,artists=excluded.artists,
       producers=excluded.producers,album=excluded.album,year=excluded.year,date=excluded.date,genre=excluded.genre,trackNo=excluded.trackNo,
       discNo=excluded.discNo,duration=excluded.duration,hasCover=excluded.hasCover`,
    id, rel, Math.floor(st.mtimeMs), st.size, x.title, x.artist, JSON.stringify(x.artists), JSON.stringify(x.producers), x.album,
    x.year ?? null, x.date ?? null, x.genre ?? null, x.trackNo ?? null, x.discNo ?? null, x.duration, x.hasCover, uploadedBy,
  );
  // a song that says "(Live …)" in its title starts out as a live version; later edits by the owner win
  run('UPDATE tracks SET live=? WHERE id=? AND live IS NULL', LIVE_TITLE.test(x.title) ? 1 : 0, id);
  await inheritAlbumCover(id);
  artistMap = null;
  analyseLater(id);
  if (AUTO_LYRICS) recogniseLater(id);
  return id;
}

async function* walk(dir: string): AsyncGenerator<string> {
  for (const e of await fsp.readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (AUDIO.has(path.extname(e.name).toLowerCase())) yield p;
  }
}

/** A song is gone: drop everything the server kept about it (lyrics, audiobook bookmarks, saved cover). Play history stays for Wrapped. */
function forgetTrack(id: string) {
  run('DELETE FROM tracks WHERE id=?', id);
  run('DELETE FROM lyrics WHERE trackId=?', id);
  run('DELETE FROM positions WHERE trackId=?', id);
  for (const e of ['.jpg', '.png']) fs.rmSync(path.join(DATA, 'covers', id + e), { force: true });
}
let scanning: Promise<{ added: number; removed: number }> | null = null;
/** Look through the music folder. A second call while one runs waits for that one instead of starting another. */
function rescan() {
  return (scanning ??= scanOnce().finally(() => { scanning = null; }));
}
async function scanOnce() {
  const t0 = Date.now();
  let added = 0, removed = 0;
  try {
    const seen = new Set<string>();
    for await (const abs of walk(MUSIC)) {
      const rel = path.relative(MUSIC, abs);
      seen.add(rel);
      const st = await fsp.stat(abs);
      const row = get('SELECT mtime,size,edited FROM tracks WHERE path=?', rel);
      if (row && row.mtime === Math.floor(st.mtimeMs) && row.size === st.size) continue;
      if (row?.edited) continue;
      try { await indexFile(abs); added++; } catch (e) { console.warn('skip', rel, (e as Error).message); }
    }
    for (const r of all('SELECT id,path FROM tracks'))
      if (!seen.has(r.path)) { forgetTrack(r.id as string); removed++; }
    artistMap = null;
  } finally {
    queueUnanalysed();
    if (AUTO_LYRICS) queueUnrecognised();
    inheritAlbumCover().catch(() => {}); // songs that still lack the album's cover get it now
    console.log(`scan: +${added} -${removed} in ${Date.now() - t0}ms, ${get('SELECT COUNT(*) n FROM tracks')!.n} tracks`);
  }
  return { added, removed };
}

// ---- loudness analysis (volume normalisation) ---------------------------------------------
// Measured with ffmpeg's EBU R128 filter in the background, one song at a time. Without ffmpeg Juice simply plays everything as is.
const analyseQueue = new Set<string>();
let analysing = false, noFfmpeg = false;
function analyseLater(id: string) { if (!noFfmpeg) { analyseQueue.add(id); void pumpAnalysis(); } }
function queueUnanalysed() { for (const r of all('SELECT id FROM tracks WHERE lufs IS NULL AND lufsTried IS NULL')) analyseLater(r.id); }
async function pumpAnalysis() {
  if (analysing) return;
  analysing = true;
  try {
    while (analyseQueue.size && !noFfmpeg) {
      const id = analyseQueue.values().next().value as string;
      analyseQueue.delete(id);
      const r = get('SELECT path FROM tracks WHERE id=?', id);
      if (!r) continue;
      await new Promise<void>((done) => {
        execFile(process.env.JUICE_FFMPEG ?? 'ffmpeg', ['-nostats', '-hide_banner', '-i', path.join(MUSIC, r.path), '-vn', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'],
          { timeout: 120000, maxBuffer: 4e6 }, (err, _out, stderr) => {
            if ((err as NodeJS.ErrnoException | null)?.code === 'ENOENT') { noFfmpeg = true; console.log('ffmpeg not found: loudness analysis off'); return done(); }
            const m = [...String(stderr).matchAll(/\bI:\s+(-?\d+(?:\.\d+)?)\s+LUFS/g)].pop();
            if (m && Number.isFinite(Number(m[1]))) run('UPDATE tracks SET lufs=?,lufsTried=1 WHERE id=?', Number(m[1]), id);
            else run('UPDATE tracks SET lufsTried=1 WHERE id=?', id); // silent / unreadable: don't retry forever
            done();
          });
      });
    }
  } finally { analysing = false; }
}

// ---- automatic lyrics (speech recognition) --------------------------------------------------
// whisper.cpp listens to songs that have no lyrics and writes time-stamped ones, one song at a time at low priority.
// Own text is never touched: an automatic result is only stored when no lyrics row exists, and it is marked source 'auto'.
// Without the whisper binary (or with JUICE_TRANSCRIBE=0) nothing happens and nothing else breaks.
const WHISPER_BIN = process.env.JUICE_WHISPER_BIN ?? 'whisper-cli';
const WHISPER_DIR = path.join(DATA, 'whisper');
const WHISPER_TIMEOUT = (Number(process.env.JUICE_WHISPER_TIMEOUT_MIN) || 240) * 60e3; // big models are slow on a NAS: minutes per song are normal
const WHISPER_LANG = /^([a-z]{2,3}|auto)$/.test(process.env.JUICE_WHISPER_LANG ?? '') ? process.env.JUICE_WHISPER_LANG! : 'auto'; // a fixed language (e.g. en) avoids wrong guesses on loud music
const WHISPER_VAD = process.env.JUICE_WHISPER_VAD === '1'; // opt-in: voice detection can cut sung words and ad-libs/repeats (it did on the owner's songs), so it is off by default
const WHISPER_THREADS = String(Number(process.env.JUICE_WHISPER_THREADS) || 2);
let asrOff = process.env.JUICE_TRANSCRIBE === '0';
// Songs without lyrics are only written out automatically when JUICE_AUTO_LYRICS=1. By default whisper is used only when asked
// (fit pasted lyrics to the song, or the per-song / "Redo" buttons).
const AUTO_LYRICS = process.env.JUICE_AUTO_LYRICS === '1';
let asrBusy: string | null = null, asrRunning = false, asrRetry: NodeJS.Timeout | null = null;
const asrQueue = new Set<string>();
const asrRedo = new Set<string>(); // songs whose automatic text is replaced (only by a newer automatic text) once the new one is ready
const asrEligible = "asrTried IS NULL AND COALESCE(audiobook,0)=0 AND duration BETWEEN 20 AND 900 AND id NOT IN (SELECT trackId FROM lyrics)";
function recogniseLater(id: string) { if (!asrOff) { asrQueue.add(id); void pumpRecognition(); } }
function queueUnrecognised() { for (const r of all(`SELECT id FROM tracks WHERE ${asrEligible}`)) recogniseLater(r.id); }

async function whisperModel() {
  const name = process.env.JUICE_WHISPER_MODEL ?? 'small';
  if (name.endsWith('.bin')) return name;
  const file = path.join(WHISPER_DIR, `ggml-${name}.bin`);
  if (fs.existsSync(file)) return file;
  await fsp.mkdir(WHISPER_DIR, { recursive: true });
  console.log(`lyrics: downloading speech model "${name}" (one time)`);
  await downloadTo(process.env.JUICE_WHISPER_MODEL_URL ?? `https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-${name}.bin`, file);
  return file;
}

async function downloadTo(url: string, file: string) {
  await fsp.mkdir(WHISPER_DIR, { recursive: true });
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`download failed (${r.status})`);
  await pipeline(Readable.fromWeb(r.body as never), fs.createWriteStream(file + '.part'));
  await fsp.rename(file + '.part', file);
}
/** Small voice-activity model (about 1 MB). null if it can't be had: recognition then simply runs without it. */
async function vadModel(): Promise<string | null> {
  if (!WHISPER_VAD) return null;
  const env = process.env.JUICE_WHISPER_VAD_MODEL;
  if (env) return fs.existsSync(env) ? env : null;
  const file = path.join(WHISPER_DIR, 'ggml-silero-v5.1.2.bin');
  if (fs.existsSync(file)) return file;
  try { await downloadTo('https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin', file); return file; }
  catch (e) { console.warn('lyrics: voice-detection model unavailable, continuing without:', (e as Error).message); return null; }
}

const run1 = (bin: string, args: string[], timeout: number) => new Promise<{ err: NodeJS.ErrnoException | null }>((done) => {
  const cp = execFile(bin, args, { timeout, maxBuffer: 8e6 }, (err) => done({ err: err as NodeJS.ErrnoException | null }));
  if (cp.pid) try { os.setPriority(cp.pid, 19); } catch { /* not allowed: fine */ }
});

// texts recognised before notes ("♪") were handled have them inside lines: split them once (see splitNotes)
db.exec('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)');
const LIVE_TITLE = /[(\[-]\s*live\b|\blive (?:at|from|in|on)\b/i;
if (!get("SELECT v FROM kv WHERE k='live-v1'")) { // one time: existing songs that already say "(Live)" in the title
  for (const r of all('SELECT id,title FROM tracks WHERE live IS NULL')) run('UPDATE tracks SET live=? WHERE id=?', LIVE_TITLE.test(r.title as string) ? 1 : 0, r.id);
  run("INSERT INTO kv(k,v) VALUES('live-v1','1')");
}
if (!get("SELECT v FROM kv WHERE k='lyrics-notes-v1'")) {
  for (const r of all("SELECT trackId,text FROM lyrics WHERE source='auto'")) {
    const fixed = splitNotes(r.text);
    if (fixed !== r.text) run('UPDATE lyrics SET text=? WHERE trackId=?', fixed, r.trackId);
  }
  run("INSERT INTO kv(k,v) VALUES('lyrics-notes-v1','1')");
}
const BEAT_SNAP = process.env.JUICE_BEAT_SNAP !== '0'; // pull line starts onto the song's beat (rappers start on the beat)

type Heard = { kind: 'ok'; raw: string; grid: Beats | null } | { kind: 'later' } | { kind: 'fail' };
/** Lets whisper listen to one song: word-per-line LRC plus the song's beat grid. `prompt` (the lyrics, when known) helps it spell and hear the right words. */
async function listen(id: string, file: string, prompt?: string): Promise<Heard> {
  let model: string;
  try { model = await whisperModel(); } catch (e) { console.warn('lyrics:', (e as Error).message); return { kind: 'later' }; }
  await fsp.mkdir(WHISPER_DIR, { recursive: true });
  const stem = path.join(WHISPER_DIR, `tmp-${id}`);
  try {
    const a = await run1(process.env.JUICE_FFMPEG ?? 'ffmpeg', ['-y', '-nostats', '-hide_banner', '-i', path.join(MUSIC, file), '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', stem + '.wav'], 180e3);
    if (a.err) { if (a.err.code === 'ENOENT') { asrOff = true; console.log('lyrics: ffmpeg not found, automatic lyrics off'); return { kind: 'later' }; } return { kind: 'fail' }; }
    const base = ['-m', model, '-f', stem + '.wav', '-l', WHISPER_LANG, '-olrc', '-of', stem, '-t', WHISPER_THREADS, '-ml', '1', '-sow', '-mc', '0', '-np'];
    if (prompt) base.push('--prompt', prompt.replace(/\s+/g, ' ').slice(0, 700));
    const vad = await vadModel();
    let w = await run1(WHISPER_BIN, vad ? [...base, '--vad', '--vad-model', vad] : base, WHISPER_TIMEOUT);
    if (vad && w.err && w.err.code !== 'ENOENT' && !(w.err as { killed?: boolean }).killed) { // an older whisper may not know the voice-detection flags: try again plainly
      console.warn('lyrics: recognition with voice detection failed, retrying without');
      w = await run1(WHISPER_BIN, base, WHISPER_TIMEOUT);
    }
    if (w.err?.code === 'ENOENT') { asrOff = true; console.log(`lyrics: "${WHISPER_BIN}" not found, automatic lyrics off`); return { kind: 'later' }; }
    if ((w.err as { signal?: string } | null)?.signal === 'SIGILL') { asrOff = true; console.log('lyrics: this CPU lacks AVX2, automatic lyrics off'); return { kind: 'later' }; }
    if (w.err) return { kind: 'fail' };
    let grid: Beats | null = null;
    if (BEAT_SNAP) try { grid = beatGrid(await fsp.readFile(stem + '.wav')); } catch { /* no beat found: timing stays as whisper gave it */ }
    return { kind: 'ok', raw: await fsp.readFile(stem + '.lrc', 'utf8').catch(() => ''), grid };
  } finally { for (const e of ['.wav', '.lrc']) await fsp.rm(stem + e, { force: true }); }
}

async function recognise(id: string): Promise<'done' | 'skip' | 'later'> {
  const redo = asrRedo.delete(id);
  const r = get('SELECT path,title FROM tracks WHERE id=? AND ' + (redo ? "COALESCE(audiobook,0)=0 AND duration BETWEEN 20 AND 900" : asrEligible), id);
  if (!r) return 'skip';
  const have = await findLyrics(id); // lyrics in tags / .lrc file / database
  if (have && !(redo && have.source === 'auto')) { run('UPDATE tracks SET asrTried=1 WHERE id=?', id); return 'skip'; }
  const h = await listen(id, r.path);
  if (h.kind === 'later') return 'later';
  run('UPDATE tracks SET asrTried=1 WHERE id=?', id); // success or failure: never retry forever (the owner can ask again)
  if (h.kind === 'fail') { console.warn('lyrics: recognition failed for', r.title); return 'skip'; }
  const text = finishRecognised(h.raw, h.grid);
  if (!text) return 'skip'; // instrumental / nothing understandable
  // only an older automatic text may be replaced (redo); anything else that appeared meanwhile wins
  run("INSERT INTO lyrics(trackId,text,synced,source) SELECT ?,?,1,'auto' WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE id=? AND audiobook=1) ON CONFLICT(trackId) DO UPDATE SET text=excluded.text,synced=1 WHERE lyrics.source='auto'", id, text, id);
  return 'done';
}

// The user pasted lyrics without times: listen to the song and lay the lines over what is heard.
const alignJobs = new Map<string, string>(); // song → the text as it was when asked
const alignFailed = new Map<string, string>();
function alignLater(id: string, text: string) { alignFailed.delete(id); alignJobs.set(id, text); void pumpRecognition(); }
async function alignOne(id: string, text: string): Promise<'done' | 'later'> {
  const r = get('SELECT path FROM tracks WHERE id=?', id);
  if (!r) return 'done';
  const h = await listen(id, r.path, text);
  if (h.kind === 'later') return 'later';
  if (h.kind === 'fail') { alignFailed.set(id, 'The server could not listen to this song.'); return 'done'; }
  const lines = alignText(text, recognisedWords(h.raw));
  if (!lines) { alignFailed.set(id, 'These lyrics do not seem to match the song – check that it is the right text.'); return 'done'; }
  if (h.grid) snapToBeats(lines, h.grid);
  // the text may have been edited meanwhile: only the exact text that was aligned is replaced
  run("UPDATE lyrics SET text=?,synced=1 WHERE trackId=? AND text=? AND source<>'auto'", toLrc(lines), id, text);
  return 'done';
}

async function pumpRecognition() {
  if (asrRunning || asrOff) return;
  asrRunning = true;
  try {
    while ((alignJobs.size || asrQueue.size) && !asrOff) {
      if (alignJobs.size) { // asked for by a person: before the background work
        const [id, text] = alignJobs.entries().next().value as [string, string];
        alignJobs.delete(id);
        asrBusy = id;
        const res = await alignOne(id, text).catch((e) => { console.warn('lyrics:', (e as Error).message); alignFailed.set(id, 'Something went wrong.'); return 'done' as const; });
        asrBusy = null;
        if (res === 'later') { alignFailed.set(id, 'The speech model is not available yet – try again later.'); alignJobs.clear(); }
        continue;
      }
      const id = asrQueue.values().next().value as string;
      asrQueue.delete(id);
      asrBusy = id;
      const res = await recognise(id).catch((e) => { console.warn('lyrics:', (e as Error).message); return 'skip' as const; });
      asrBusy = null;
      if (res === 'later') { // model not downloadable right now: try again in 30 minutes
        asrQueue.clear();
        if (!asrOff && !asrRetry) asrRetry = setTimeout(() => { asrRetry = null; queueUnrecognised(); }, 30 * 60e3);
        break;
      }
    }
  } finally { asrRunning = false; asrBusy = null; }
}

// ---- http helpers -----------------------------------------------------------
type Req = http.IncomingMessage;
type Res = http.ServerResponse;
const json = (res: Res, code: number, body: unknown) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};
const readJson = async (req: Req) => {
  const chunks: Buffer[] = [];
  let n = 0;
  for await (const c of req) { n += c.length; if (n > 1e6) throw new Error('body too large'); chunks.push(c); }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};
};

function checkLogin(username: string, password: string) {
  const name = username.trim().toLowerCase();
  const u = get('SELECT salt,hash FROM users WHERE name=?', name);
  const env = USERS.get(name);
  if (env && !u) return crypto.timingSafeEqual(env, crypto.createHash('sha256').update(password).digest());
  if (!u) { crypto.scryptSync(password, 'x'.repeat(32), 32); return false; } // keep timing similar
  if (!/^[0-9a-f]{64}$/.test(String(u.hash))) return false; // accounts made by single sign-on have no password
  return crypto.timingSafeEqual(Buffer.from(u.hash, 'hex'), crypto.scryptSync(password, u.salt, 32));
}
/** Sessions are stored as a hash of the token, so a copied database (backup, leak) does not let anyone sign in. */
const tokenHash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');
const sid = (hash: string) => hash.slice(0, 16); // device id shown in Settings → Devices
if (!get("SELECT v FROM kv WHERE k='session-hash-v1'")) { // one time: hash tokens stored before this
  for (const r of all('SELECT token FROM sessions')) run('UPDATE sessions SET token=? WHERE token=?', tokenHash(String(r.token)), r.token);
  run("INSERT INTO kv(k,v) VALUES('session-hash-v1','1')");
}
// <audio>/<img> cannot send headers, so music and cover URLs carry a key. It is NOT the login token: it only opens
// songs, covers and artist pictures, and stops working when that device is signed out.
const MEDIA_SECRET = (() => {
  const r = get("SELECT v FROM kv WHERE k='media-secret'");
  if (r) return String(r.v);
  const v = crypto.randomBytes(32).toString('hex');
  run("INSERT INTO kv(k,v) VALUES('media-secret',?)", v);
  return v;
})();
const mediaMac = (hash: string) => crypto.createHmac('sha256', MEDIA_SECRET).update(hash).digest('hex').slice(0, 32);
const mediaKey = (hash: string) => `${sid(hash)}.${mediaMac(hash)}`;
function mediaUser(k: string): string | null {
  const m = /^([0-9a-f]{16})\.([0-9a-f]{32})$/.exec(k);
  if (!m) return null;
  for (const s of all('SELECT token,user,created FROM sessions WHERE substr(token,1,16)=?', m[1])) {
    if (Date.now() - s.created > TOKEN_TTL) continue;
    if (crypto.timingSafeEqual(Buffer.from(mediaMac(String(s.token))), Buffer.from(m[2]))) return s.user;
  }
  return null;
}
function deviceName(ua: string) {
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Linux|X11/i.test(ua) ? 'Linux' : /Mac/i.test(ua) ? 'Mac' : 'Device';
  const app = /; wv\)|Juice\//i.test(ua) ? 'Juice app' : /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return `${app} on ${os}`;
}
function newSession(name: string, req?: Req) {
  const token = crypto.randomBytes(32).toString('hex');
  run('INSERT INTO sessions(token,user,created,device,ip,seen) VALUES(?,?,?,?,?,?)', tokenHash(token), name, Date.now(),
    req ? deviceName(String(req.headers['user-agent'] ?? '')) : null, req ? clientIp(req) : null, Date.now());
  return token;
}

// ---- Single sign-on (OpenID Connect + PKCE) ----
let oidcMeta: { at: number; v: any } | null = null;
async function oidcConfig() {
  if (oidcMeta && Date.now() - oidcMeta.at < 3600e3) return oidcMeta.v;
  const r = await fetch(`${OIDC_ISSUER}/.well-known/openid-configuration`, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`provider answered ${r.status}`);
  const v = await r.json();
  if (!v.authorization_endpoint || !v.token_endpoint) throw new Error('provider configuration is incomplete');
  oidcMeta = { at: Date.now(), v };
  return v;
}
const b64u = (b: Buffer) => b.toString('base64url');
const oidcPending = new Map<string, { verifier: string; nonce: string; app: boolean; exp: number }>();
const oidcCodes = new Map<string, { token: string; name: string; exp: number }>(); // one-time codes the page/app swaps for the real session token
const oidcSweep = () => { const t = Date.now(); for (const [k, v] of oidcPending) if (v.exp < t) oidcPending.delete(k); for (const [k, v] of oidcCodes) if (v.exp < t) oidcCodes.delete(k); };
const publicBase = (req: Req) => PUBLIC_URL || `${String(req.headers['x-forwarded-proto'] ?? 'http').split(',')[0].trim()}://${String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '').split(',')[0].trim()}`;
/** Which Juice account does this sign-in belong to? An existing name (username or e-mail from the provider) keeps its playlists and history; a new person gets an account if there is room. */
function oidcUserName(c: Record<string, any>): string | null {
  const cands = [c.preferred_username, c.email, c.sub].map((x) => (typeof x === 'string' ? x.trim().toLowerCase() : '')).filter(Boolean);
  const known = (n: string) => USERS.has(n) || !!get('SELECT name FROM users WHERE name=?', n);
  for (const n of cands) if (known(n)) return n;
  const n = (cands[0] ?? '').replace(/[^a-z0-9_.@+-]/g, '');
  if (n.length < 3 || n.length > 64) return null;
  const total = new Set([...USERS.keys(), ...all('SELECT name FROM users').map((r) => r.name as string)]).size;
  if (total >= MAX_USERS) return null;
  run('INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?)', n, '', 'sso', Date.now());
  return n;
}
const ssoPage = (res: http.ServerResponse, status: number, msg: string, redirect?: string) => {
  const esc = (x: string) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">${redirect ? `<meta http-equiv=refresh content="0;url=${esc(redirect)}">` : ''}<title>Juice</title><body style="font:16px system-ui;background:#0e0e12;color:#eee;display:grid;place-items:center;min-height:90vh;text-align:center"><div><h2>Juice</h2><p>${esc(msg)}</p>${redirect ? `<p><a style="color:#ff8a3d" href="${esc(redirect)}">Open Juice</a></p>` : '<p><a style="color:#ff8a3d" href="/">Back</a></p>'}</div>`);
};

// ---- Wrapped: a look back at the year, visible only in December (it drops on 1 Dec and is gone on 1 Jan) ----
const WRAP_TZ = process.env.JUICE_TZ || 'Europe/Copenhagen';
const wrapNow = () => (process.env.JUICE_WRAPPED_NOW ? new Date(process.env.JUICE_WRAPPED_NOW) : new Date()); // the variable is only for testing
const wrapFmt = new Intl.DateTimeFormat('en-CA', { timeZone: WRAP_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' });
function zoned(d: Date) {
  const o: Record<string, number> = {};
  for (const x of wrapFmt.formatToParts(d)) if (x.type !== 'literal') o[x.type] = Number(x.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour };
}
const wrappedYear = () => { const z = zoned(wrapNow()); return z.m === 12 ? z.y : null; };
function wrapped(user: string) {
  const nowZ = zoned(wrapNow()), year = nowZ.m === 12 ? nowZ.y : null;
  if (!year) return { available: false };
  const rows = all(`SELECT p.at, p.secs, t.id, t.artist, t.artists, t.album, t.genre, t.duration FROM plays p JOIN tracks t ON t.id=p.trackId
    WHERE p.user=? AND p.at>? AND IFNULL(t.audiobook,0)=0 ORDER BY p.at`, user, Date.UTC(year, 0, 1) - 2 * 864e5);
  const bump = <K,>(m: Map<K, number>, k: K) => m.set(k, (m.get(k) ?? 0) + 1);
  const songs = new Map<string, number>(), artists = new Map<string, number>(), albums = new Map<string, number>(), genres = new Map<string, number>();
  const artistTracks = new Map<string, Map<string, number>>(), albumTracks = new Map<string, Map<string, number>>(), albumArtist = new Map<string, string>();
  const days = new Map<string, number>(), parts = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  let plays = 0, seconds = 0, first: { id: string; at: number } | null = null;
  for (const r of rows) {
    const z = zoned(new Date(r.at as number));
    if (z.y !== year) continue;
    plays++;
    const len = (r.duration as number) || 0;
    seconds += r.secs == null ? len : Math.min(r.secs as number, len || Infinity); // measured time; plays from older apps: the whole song
    if (!first) first = { id: r.id as string, at: r.at as number };
    const id = r.id as string;
    bump(songs, id);
    let names: string[] = [];
    try { names = JSON.parse((r.artists as string) || '[]'); } catch { /* ignore */ }
    if (!names.length) names = [r.artist as string];
    for (const n of new Set(names.filter(Boolean))) { bump(artists, n); const m = artistTracks.get(n) ?? artistTracks.set(n, new Map()).get(n)!; bump(m, id); }
    const al = r.album as string;
    bump(albums, al); albumArtist.set(al, albumArtist.get(al) ?? (r.artist as string));
    const am = albumTracks.get(al) ?? albumTracks.set(al, new Map()).get(al)!; bump(am, id);
    const g = ((r.genre as string) || '').trim();
    if (g) bump(genres, g);
    bump(days, `${z.y}-${String(z.m).padStart(2, '0')}-${String(z.d).padStart(2, '0')}`);
    parts[z.h >= 5 && z.h < 12 ? 'morning' : z.h >= 12 && z.h < 17 ? 'afternoon' : z.h >= 17 && z.h < 22 ? 'evening' : 'night']++;
  }
  const top = <K,>(m: Map<K, number>, n: number) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
  const best = (m?: Map<string, number>) => (m ? top(m, 1)[0]?.[0] : undefined);
  const dayNums = [...days.keys()].sort().map((k) => { const [y, mo, d] = k.split('-').map(Number); return Date.UTC(y, mo - 1, d) / 864e5; });
  let streak = 0, run = 0;
  dayNums.forEach((n, i) => { run = i > 0 && n === dayNums[i - 1] + 1 ? run + 1 : 1; streak = Math.max(streak, run); });
  const busy = top(days, 1)[0];
  const part = (Object.entries(parts) as [string, number][]).sort((a, b) => b[1] - a[1])[0];
  const genreTotal = [...genres.values()].reduce((a, b) => a + b, 0);
  return {
    available: true, year, daysLeft: 31 - nowZ.d, plays, minutes: Math.round(seconds / 60), songs: songs.size, artists: artists.size, daysListened: days.size, streak,
    topSongs: top(songs, 5).map(([id, n]) => ({ id, n })),
    topArtists: top(artists, 5).map(([name, n]) => ({ name, n, trackId: best(artistTracks.get(name)) })),
    topAlbums: top(albums, 5).map(([name, n]) => ({ name, n, artist: albumArtist.get(name), trackId: best(albumTracks.get(name)) })),
    topGenres: top(genres, 3).map(([name, n]) => ({ name, n, pct: Math.round((n / genreTotal) * 100) })),
    busiestDay: busy ? { date: busy[0], plays: busy[1] } : null,
    partOfDay: plays ? { name: part[0], pct: Math.round((part[1] / plays) * 100) } : null,
    first,
  };
}

/** The caller's token, hashed. Only the Authorization header counts, except `?token=` on media URLs
 *  (apps from before 0.6.26 still build their music/cover links that way). */
function callerHash(req: Req, url: URL, allowQuery: boolean) {
  const h = req.headers.authorization;
  const token = h?.startsWith('Bearer ') ? h.slice(7) : allowQuery ? url.searchParams.get('token') : null;
  return token ? tokenHash(token) : '';
}
function authUser(req: Req, url: URL, allowQuery = false): string | null {
  const hash = callerHash(req, url, allowQuery);
  if (!hash) return null;
  const s = get('SELECT user,created,seen FROM sessions WHERE token=?', hash);
  if (!s || Date.now() - s.created > TOKEN_TTL) return null;
  if (!s.seen || Date.now() - s.seen > 60e3) run('UPDATE sessions SET seen=?,ip=? WHERE token=?', Date.now(), clientIp(req), hash);
  return s.user;
}

const fails = new Map<string, { n: number; t: number }>();
const clientIp = (req: Req) => String(req.headers['cf-connecting-ip'] ?? req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '');

const trackJson = (r: Row) => ({
  mime: MIME[path.extname(String(r.path ?? '')).toLowerCase()],
  live: r.live ? true : undefined,
  liveKind: r.live === 2 ? 'official' : r.live === 3 ? 'crowd' : undefined,
  id: r.id, title: r.title, artist: r.artist, artists: JSON.parse(r.artists ?? '[]'), producers: JSON.parse(r.producers ?? '[]'),
  album: r.album, year: r.year ?? undefined, date: r.date ?? undefined, genre: r.genre ?? undefined, trackNo: r.trackNo ?? undefined,
  discNo: r.discNo ?? undefined, duration: r.duration, hasCover: !!r.hasCover, uploadedBy: r.uploadedBy ?? 'library', added: r.mtime ?? 0,
  audiobook: r.audiobook ? true : undefined,
  lufs: r.lufs ?? undefined, // integrated loudness; apps use it to even out volume between songs
  rev: r.edited > 1 ? r.edited : undefined, // changes when tags/cover were edited → apps refetch the cover
});

function sendFile(req: Req, res: Res, file: string, mime: string, st: fs.Stats) {
  const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  const base = { 'Content-Type': mime, 'Accept-Ranges': 'bytes', 'Cache-Control': (res.getHeader('Cache-Control') as string) ?? 'private, max-age=86400' };
  if (range) {
    let start = range[1] ? Number(range[1]) : st.size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
    if (!range[1] && !range[2]) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    start = Math.max(0, start); end = Math.min(end, st.size - 1);
    if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { ...base, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...base, 'Content-Length': st.size });
  fs.createReadStream(file).pipe(res);
}

async function sendCover(req: Req, res: Res, id: string) {
  const r = get('SELECT path FROM tracks WHERE id=?', id);
  if (!r) return json(res, 404, { error: 'not found' });
  const cached = ['.jpg', '.png'].map((e) => path.join(DATA, 'covers', id + e)).find((f) => fs.existsSync(f));
  if (cached) return sendFile(req, res, cached, cached.endsWith('.png') ? 'image/png' : 'image/jpeg', fs.statSync(cached));
  const abs = path.join(MUSIC, r.path);
  try {
    const pic = selectCover((await parseFile(abs)).common.picture);
    if (pic) {
      const f = path.join(DATA, 'covers', id + (pic.format.includes('png') ? '.png' : '.jpg'));
      await fsp.writeFile(f, pic.data);
      return sendFile(req, res, f, pic.format.includes('png') ? 'image/png' : 'image/jpeg', fs.statSync(f));
    }
  } catch { /* fall through */ }
  const img = imageIn(path.dirname(abs));
  if (img) return sendFile(req, res, img, img.endsWith('.png') ? 'image/png' : 'image/jpeg', fs.statSync(img));
  json(res, 404, { error: 'no cover' });
}

// ---- feedback -------------------------------------------------------------
// Every submission is stored in the DB. With JUICE_GITEA_TOKEN it also becomes an issue labelled "feedback" in the Gitea repo
// JUICE_GITEA_REPO (default marlo/juice on JUICE_GITEA_URL, default https://git.maidev.dk), with a machine-readable block,
// so Claude (or anyone) can pick it up. The older JUICE_GITHUB_TOKEN/_REPO (GitHub issues) still works when no Gitea token is set.
const GITEA_TOKEN = process.env.JUICE_GITEA_TOKEN ?? '';
const GITEA_URL = (process.env.JUICE_GITEA_URL ?? 'https://git.maidev.dk').replace(/\/+$/, '');
const GITEA_REPO = process.env.JUICE_GITEA_REPO ?? 'marlo/juice';
const GH_TOKEN = GITEA_TOKEN ? '' : process.env.JUICE_GITHUB_TOKEN ?? '';
const GH_REPO = process.env.JUICE_GITHUB_REPO ?? '';
const ISSUES_ON = !!GITEA_TOKEN || !!(GH_TOKEN && GH_REPO);
const issueTarget = GITEA_TOKEN ? `${GITEA_URL}/${GITEA_REPO}` : GH_TOKEN && GH_REPO ? `github:${GH_REPO}` : 'db only';
/** Gitea wants label ids, not names: look them up (and create missing ones) once. */
const giteaLabels = new Map<string, number>();
async function giteaLabelIds(names: string[]): Promise<number[]> {
  const api = `${GITEA_URL}/api/v1/repos/${GITEA_REPO}/labels`;
  const h = { Authorization: `token ${GITEA_TOKEN}`, 'Content-Type': 'application/json' };
  if (!giteaLabels.size) {
    const r = await fetch(`${api}?limit=50`, { headers: h });
    if (r.ok) for (const l of (await r.json()) as { id: number; name: string }[]) giteaLabels.set(l.name, l.id);
  }
  const colors: Record<string, string> = { feedback: '#F76707', bug: '#e11d48', crash: '#7f1d1d', idea: '#2563eb', other: '#6b7280' };
  for (const n of names) {
    if (giteaLabels.has(n)) continue;
    const r = await fetch(api, { method: 'POST', headers: h, body: JSON.stringify({ name: n, color: colors[n] ?? '#6b7280' }) });
    if (r.ok) giteaLabels.set(n, ((await r.json()) as { id: number }).id);
  }
  return names.map((n) => giteaLabels.get(n)).filter((x): x is number => x != null);
}
const KINDS = ['bug', 'idea', 'other', 'crash'];
try { db.exec('ALTER TABLE feedback ADD COLUMN sig TEXT'); } catch { /* column exists */ }
const crashLog: number[] = []; // timestamps of crash reports, for a global daily cap

async function createIssue(id: number, user: string, kind: string, text: string, meta: Record<string, unknown>) {
  const title = `[${kind}] ${(kind === 'crash' ? text.split('\n')[0] : text).replace(/\s+/g, ' ').slice(0, 70)}${text.length > 70 ? '…' : ''}`;
  const body = [
    '## Feedback from Juice',
    `- **Type:** ${kind}`,
    `- **From:** ${user}`,
    ...Object.entries(meta).map(([k, v]) => `- **${k}:** ${String(v).slice(0, 200)}`),
    '',
    '### Message',
    text,
    '',
    '<!-- juice-feedback ' + JSON.stringify({ id, kind, user, ...meta }) + ' -->',
    '',
    '_Task for Claude: read this feedback, find the relevant code in `app/` or `server/`, implement it, and mention this issue in the commit._',
  ].join('\n');
  const labels = kind === 'crash' ? ['feedback', 'bug', 'crash'] : ['feedback', kind];
  if (GITEA_TOKEN) {
    const r = await fetch(`${GITEA_URL}/api/v1/repos/${GITEA_REPO}/issues`, {
      method: 'POST',
      headers: { Authorization: `token ${GITEA_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, labels: await giteaLabelIds(labels).catch(() => []) }),
    });
    if (!r.ok) throw new Error(`Gitea ${r.status}`);
    return ((await r.json()) as { html_url: string }).html_url;
  }
  const r = await fetch(`https://api.github.com/repos/${GH_REPO}/issues`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'juice-server', 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, body, labels }),
  });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  return ((await r.json()) as { html_url: string }).html_url;
}

// ---- upload -----------------------------------------------------------------
const safe = (s: string) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^[. ]+|[. ]+$/g, '').slice(0, 120) || '_';

async function findDuplicate(tmp: string, digest: string, x: { title: string; artist: string; duration: number }) {
  const byHash = get('SELECT title,artist FROM tracks WHERE sha=?', digest);
  if (byHash) return byHash;
  const size = (await fsp.stat(tmp)).size;
  for (const r of all('SELECT id,path,title,artist FROM tracks WHERE sha IS NULL AND size=?', size)) {
    try {
      const h = crypto.createHash('sha256').update(await fsp.readFile(path.join(MUSIC, r.path))).digest('hex');
      run('UPDATE tracks SET sha=? WHERE id=?', h, r.id);
      if (h === digest) return r;
    } catch { /* file vanished: ignore */ }
  }
  const key = artistKey(x.artist), tk = artistKey(x.title);
  return all('SELECT title,artist,duration FROM tracks').find((r) =>
    artistKey(r.artist) === key && artistKey(r.title) === tk && Math.abs((r.duration ?? 0) - x.duration) <= 3);
}

async function finalize(res: Res, user: string, tmp: string, ext: string, filename: string, fields: Record<string, string>, digest: string) {
    const list = (k: string) => { try { const v = JSON.parse(fields[k] ?? '[]'); return Array.isArray(v) ? v.map(String) : []; } catch { return []; } };
    const num = (k: string) => (fields[k] && Number.isFinite(Number(fields[k])) ? Number(fields[k]) : undefined);
    const ov: Overrides = {
      title: fields.title?.trim() || undefined, artist: fields.artist?.trim() || undefined, artists: list('artists'),
      producers: list('producers'), album: fields.album?.trim() || undefined, year: num('year'), date: fields.date || undefined,
      genre: fields.genre || undefined, trackNo: num('trackNo'), discNo: num('discNo'),
    };
    let x;
    try { x = await readMeta(tmp, ov, filename); } catch { await fsp.rm(tmp, { force: true }); return json(res, 415, { error: 'unreadable audio' }); }
    const dup = fields.force === '1' ? undefined : await findDuplicate(tmp, digest, x);
    if (dup) { await fsp.rm(tmp, { force: true }); return json(res, 409, { error: 'duplicate', title: dup.title, artist: dup.artist }); }
    const dir = path.join(MUSIC, safe(x.artist), safe(x.album));
    await fsp.mkdir(dir, { recursive: true });
    const nn = x.trackNo ? String(x.trackNo).padStart(2, '0') + ' ' : '';
    let dest = path.join(dir, `${nn}${safe(x.title)}${ext}`);
    for (let i = 2; fs.existsSync(dest); i++) dest = path.join(dir, `${nn}${safe(x.title)} (${i})${ext}`);
    await fsp.rename(tmp, dest);
    const id = await indexFile(dest, user, {
      title: x.title, artist: x.artist, artists: x.artists, producers: x.producers, album: x.album,
      year: x.year, date: x.date, genre: x.genre, trackNo: x.trackNo, discNo: x.discNo,
    });
    run('UPDATE tracks SET sha=? WHERE id=?', digest, id);
    if (fields.live === '0' || fields.live === '1' || fields.live === '2' || fields.live === '3') run('UPDATE tracks SET live=? WHERE id=?', Number(fields.live), id); // the uploader's choice beats the title guess
    json(res, 201, trackJson(get('SELECT * FROM tracks WHERE id=?', id)!));
}

function upload(req: Req, res: Res, user: string) {
  const fields: Record<string, string> = {};
  let tmp = '';
  let ext = '';
  let filename = '';
  let done: Promise<void> | null = null;
  let tooBig = false;
  const sha = crypto.createHash('sha256');
  const bb = Busboy({ headers: req.headers, limits: { fileSize: MAX_UPLOAD, files: 1 } });
  bb.on('field', (k, v) => { fields[k] = v; });
  bb.on('file', (_name, stream, info) => {
    filename = info.filename ?? "";
    ext = path.extname(filename).toLowerCase();
    if (!AUDIO.has(ext)) { stream.resume(); return; }
    tmp = path.join(MUSIC, '.juice-tmp', crypto.randomUUID() + ext);
    const out = fs.createWriteStream(tmp);
    stream.on('limit', () => { tooBig = true; });
    stream.on('data', (c: Buffer) => sha.update(c));
    stream.pipe(out);
    done = new Promise((ok, bad) => { out.on('finish', ok); out.on('error', bad); });
  });
  bb.on('close', async () => {
    try {
      if (!tmp) return json(res, 415, { error: 'not an audio file' });
      await done;
      if (tooBig) { await fsp.rm(tmp, { force: true }); return json(res, 413, { error: 'too large' }); }
      await finalize(res, user, tmp, ext, filename, fields, sha.digest('hex'));
    } catch (e) {
      console.error('upload failed', e);
      if (tmp) await fsp.rm(tmp, { force: true });
      if (!res.headersSent) json(res, 500, { error: 'upload failed' });
    }
  });
  bb.on('error', () => { if (!res.headersSent) json(res, 400, { error: 'bad upload' }); });
  req.pipe(bb);
}


// ---- chunked / resumable upload (Cloudflare caps one request at 100 MB) ----------
const CHUNKS = new Map<string, { user: string; tmp: string; ext: string; filename: string; size: number; at: number }>();
setInterval(() => {
  for (const [id, u] of CHUNKS) if (Date.now() - u.at > 6 * 3600e3) { fsp.rm(u.tmp, { force: true }).catch(() => {}); CHUNKS.delete(id); }
}, 600e3).unref();

async function chunked(req: Req, res: Res, url: URL, user: string, m: string): Promise<boolean> {
  const p = url.pathname;
  if (p === '/api/upload/init' && m === 'POST') {
    const b = await readJson(req);
    const filename = String(b.filename ?? '');
    const ext = path.extname(filename).toLowerCase();
    if (!AUDIO.has(ext)) { json(res, 415, { error: 'not an audio file' }); return true; }
    if (Number(b.size) > MAX_UPLOAD) { json(res, 413, { error: 'too large' }); return true; }
    const id = crypto.randomUUID();
    const tmp = path.join(MUSIC, '.juice-tmp', id + ext);
    await fsp.mkdir(path.dirname(tmp), { recursive: true });
    await fsp.writeFile(tmp, '');
    CHUNKS.set(id, { user, tmp, ext, filename, size: Number(b.size) || 0, at: Date.now() });
    json(res, 201, { id });
    return true;
  }
  const mm = p.match(/^\/api\/upload\/([0-9a-f-]{36})(\/finish)?$/);
  if (!mm) return false;
  const u = CHUNKS.get(mm[1]);
  if (!u || u.user !== user) { json(res, 404, { error: 'unknown upload' }); return true; }
  u.at = Date.now();
  const have = async () => (await fsp.stat(u.tmp)).size;
  if (!mm[2] && m === 'GET') { json(res, 200, { received: await have() }); return true; }
  if (!mm[2] && m === 'PUT') {
    const offset = Number(url.searchParams.get('offset'));
    const cur = await have();
    if (offset !== cur) { json(res, 409, { error: 'offset mismatch', received: cur }); return true; }
    const out = fs.createWriteStream(u.tmp, { flags: 'a' });
    try { await new Promise<void>((ok, bad) => { req.pipe(out); out.on('finish', ok); out.on('error', bad); req.on('aborted', () => bad(new Error('aborted'))); }); }
    catch { out.destroy(); json(res, 400, { error: 'chunk failed', received: await have() }); return true; }
    const n = await have();
    if (n > MAX_UPLOAD) { await fsp.rm(u.tmp, { force: true }); CHUNKS.delete(mm[1]); json(res, 413, { error: 'too large' }); return true; }
    json(res, 200, { received: n });
    return true;
  }
  if (mm[2] && m === 'POST') {
    const fields = (await readJson(req)) as Record<string, string>;
    for (const k of Object.keys(fields)) fields[k] = String(fields[k]);
    if (u.size && (await have()) !== u.size) { json(res, 409, { error: 'incomplete', received: await have() }); return true; }
    CHUNKS.delete(mm[1]);
    try {
      const h = crypto.createHash('sha256');
      await new Promise<void>((ok, bad) => { const r = fs.createReadStream(u.tmp); r.on('data', (c) => h.update(c)); r.on('end', ok); r.on('error', bad); });
      await finalize(res, user, u.tmp, u.ext, u.filename, fields, h.digest('hex'));
    } catch (e) {
      console.error('chunked finish failed', e);
      await fsp.rm(u.tmp, { force: true });
      if (!res.headersSent) json(res, 500, { error: 'upload failed' });
    }
    return true;
  }
  return false;
}


// ---- editing tags / covers / lyrics (stored in the database; your audio files are never rewritten) -------------------------
function editTrack(id: string, b: Record<string, any>) {
  const cur = get('SELECT * FROM tracks WHERE id=?', id)!;
  const str = (v: unknown, d: any) => (typeof v === 'string' ? v.trim().slice(0, 200) : d);
  const num = (v: unknown, d: any) => (v === '' || v === null ? null : Number.isFinite(Number(v)) && v !== undefined ? Math.trunc(Number(v)) : d);
  const artist = typeof b.artist === 'string' && b.artist.trim() ? canon(b.artist.trim()) : cur.artist;
  const arts: string[] = Array.isArray(b.artists) ? b.artists.map((a: string) => canon(String(a).trim())).filter(Boolean) : JSON.parse(cur.artists);
  if (arts[0] !== artist) arts.unshift(artist);
  const producers = Array.isArray(b.producers) ? b.producers.map((a: string) => String(a).trim()).filter(Boolean) : JSON.parse(cur.producers ?? '[]');
  const date = typeof b.date === 'string' ? b.date.trim() || null : cur.date;
  run('UPDATE tracks SET title=?,artist=?,artists=?,producers=?,album=?,genre=?,date=?,year=?,trackNo=?,discNo=?,edited=? WHERE id=?',
    str(b.title, cur.title) || cur.title, artist, JSON.stringify([...new Set(arts)]), JSON.stringify(producers), str(b.album, cur.album) || cur.album,
    str(b.genre, cur.genre) || null, date, 'year' in b ? num(b.year, cur.year) : date ? parseInt(date) || cur.year : cur.year,
    num(b.trackNo, cur.trackNo), num(b.discNo, cur.discNo), Date.now(), id);
  if (typeof b.live === 'boolean') run('UPDATE tracks SET live=? WHERE id=?', !b.live ? 0 : b.liveKind === 'official' ? 2 : b.liveKind === 'crowd' ? 3 : 1, id);
  if (typeof b.audiobook === 'boolean') {
    run('UPDATE tracks SET audiobook=? WHERE id=?', b.audiobook ? 1 : 0, id);
    if (b.audiobook) { asrQueue.delete(id); run("DELETE FROM lyrics WHERE trackId=? AND source='auto'", id); } // Audiobooks get no lyrics
  }
  artistMap = null;
}

async function setCover(id: string, data: Buffer) {
  const png = data.subarray(0, 4).toString('hex') === '89504e47';
  const jpg = data.subarray(0, 3).toString('hex') === 'ffd8ff';
  if (!png && !jpg) throw new Error('not a PNG or JPEG image');
  for (const e of ['.jpg', '.png']) await fsp.rm(path.join(DATA, 'covers', id + e), { force: true });
  await fsp.writeFile(path.join(DATA, 'covers', id + (png ? '.png' : '.jpg')), data);
  run('UPDATE tracks SET hasCover=1,edited=? WHERE id=?', Date.now(), id);
}
/** A song without a cover of its own gets the cover the owner picked for the rest of its album (same album name, shared artist). */
const albumKey = (a: string) => a.toLowerCase().replace(/\s+/g, ' ').trim();
const artistSet = (r: Row) => { const l = [r.artist as string]; try { l.push(...(JSON.parse((r.artists as string) || '[]') as string[])); } catch { /* ignore */ } return new Set(l.map((x) => x.toLowerCase().trim()).filter(Boolean)); };
async function inheritAlbumCover(id?: string) {
  const bare = id ? all('SELECT id,album,artist,artists FROM tracks WHERE id=? AND hasCover=0', id) : all('SELECT id,album,artist,artists FROM tracks WHERE hasCover=0');
  if (!bare.length) return;
  const donors = all('SELECT id,album,artist,artists FROM tracks WHERE hasCover=1 AND edited>1');
  for (const me of bare) {
    const mine = artistSet(me), key = albumKey(me.album as string);
    if (!key || key === 'singles') continue; // "Singles" is where songs without an album land: not one album, so no shared cover
    const sib = donors.find((d) => albumKey(d.album as string) === key && [...artistSet(d)].some((a) => mine.has(a)));
    if (!sib) continue;
    const f = ['.jpg', '.png'].map((e) => path.join(DATA, 'covers', sib.id + e)).find((x) => fs.existsSync(x));
    if (f) await setCover(me.id as string, await fsp.readFile(f));
  }
}
async function readBuffer(req: Req, max: number) {
  const chunks: Buffer[] = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new Error('too large'); chunks.push(c); }
  return Buffer.concat(chunks);
}

const isSynced = (t: string) => /^\s*\[\d+:\d{2}(\.\d+)?\]/m.test(t);
async function findLyrics(id: string) {
  const row = get('SELECT * FROM lyrics WHERE trackId=?', id);
  if (row) return { text: row.text as string, synced: !!row.synced, source: row.source as string };
  const t = get('SELECT path FROM tracks WHERE id=?', id);
  if (!t) return null;
  const abs = path.join(MUSIC, t.path);
  const base = abs.slice(0, abs.length - path.extname(abs).length);
  for (const e of ['.lrc', '.txt']) {
    try { const text = (await fsp.readFile(base + e, 'utf8')).trim(); if (text) return { text, synced: isSynced(text), source: 'file' }; } catch { /* none */ }
  }
  try {
    const l = (await parseFile(abs)).common.lyrics?.[0];
    const text = typeof l === 'string' ? l : (l as any)?.text ?? '';
    if (text.trim()) return { text: text.trim(), synced: isSynced(text), source: 'tags' };
  } catch { /* unreadable */ }
  return null;
}
async function lookupLyrics(id: string) {
  const t = get('SELECT * FROM tracks WHERE id=?', id)!;
  const q = new URLSearchParams({ artist_name: t.artist, track_name: t.title, album_name: t.album, duration: String(Math.round(t.duration)) });
  const r = await fetch(`https://lrclib.net/api/get?${q}`, { headers: { 'User-Agent': 'Juice (self-hosted music player)' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) return null;
  const d = (await r.json()) as { syncedLyrics?: string; plainLyrics?: string };
  const text = (d.syncedLyrics || d.plainLyrics || '').trim();
  return text ? { text, synced: !!d.syncedLyrics, source: 'lrclib' } : null;
}

// ---- routes -----------------------------------------------------------------
async function api(req: Req, res: Res, url: URL) {
  const p = url.pathname;
  const m = req.method ?? 'GET';
  let mm0: RegExpMatchArray | null;

  if (p === '/api/health') return json(res, 200, { ok: true });

  if (p === '/api/auth/config' && m === 'GET') return json(res, 200, { oidc: OIDC_ON, name: OIDC_NAME });
  if (OIDC_ON && (p === '/api/auth/login' || p === '/api/auth/register') && m === 'POST') return json(res, 403, { error: `Sign in with ${OIDC_NAME}` });

  if (OIDC_ON && p === '/api/auth/oidc/start' && m === 'GET') {
    try {
      const cfg = await oidcConfig();
      oidcSweep();
      if (oidcPending.size > 500) return json(res, 429, { error: 'too many sign-ins at once' });
      const state = b64u(crypto.randomBytes(16)), verifier = b64u(crypto.randomBytes(32)), nonce = b64u(crypto.randomBytes(16));
      oidcPending.set(state, { verifier, nonce, app: url.searchParams.get('app') === '1', exp: Date.now() + 10 * 60e3 });
      const q = new URLSearchParams({
        response_type: 'code', client_id: OIDC_ID, redirect_uri: publicBase(req) + '/api/auth/oidc/callback', scope: 'openid profile email',
        state, nonce, code_challenge: b64u(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256',
      });
      res.writeHead(302, { Location: cfg.authorization_endpoint + (String(cfg.authorization_endpoint).includes('?') ? '&' : '?') + q, 'Cache-Control': 'no-store' });
      return res.end();
    } catch (e) { console.warn('sso start:', (e as Error).message); return ssoPage(res, 502, `Cannot reach ${OIDC_NAME} right now.`); }
  }

  if (OIDC_ON && p === '/api/auth/oidc/callback' && m === 'GET') {
    const state = url.searchParams.get('state') ?? '';
    const st = oidcPending.get(state);
    oidcPending.delete(state);
    if (!st || st.exp < Date.now()) return ssoPage(res, 400, 'This sign-in took too long or was already used. Please try again.');
    if (url.searchParams.get('error') || !url.searchParams.get('code')) return ssoPage(res, 403, `${OIDC_NAME} did not let you in.`);
    try {
      const cfg = await oidcConfig();
      const tr = await fetch(cfg.token_endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(15000),
        body: new URLSearchParams({
          grant_type: 'authorization_code', code: url.searchParams.get('code')!, redirect_uri: publicBase(req) + '/api/auth/oidc/callback',
          client_id: OIDC_ID, code_verifier: st.verifier, ...(OIDC_SECRET ? { client_secret: OIDC_SECRET } : {}),
        }),
      });
      const tok: any = await tr.json().catch(() => ({}));
      if (!tr.ok || !tok.id_token) throw new Error(`token endpoint: ${tr.status} ${tok.error ?? ''}`);
      // the id_token came straight from the provider over TLS, so its contents are trusted; still check who it is for
      const idc = JSON.parse(Buffer.from(String(tok.id_token).split('.')[1] ?? '', 'base64url').toString('utf8'));
      const aud = ([] as string[]).concat(idc.aud ?? []);
      if (String(idc.iss ?? '').replace(/\/+$/, '') !== OIDC_ISSUER || !aud.includes(OIDC_ID) || idc.nonce !== st.nonce || (idc.exp && idc.exp * 1000 < Date.now()))
        throw new Error('id_token does not match this sign-in');
      let claims: Record<string, any> = idc;
      if (cfg.userinfo_endpoint && tok.access_token) {
        try { const ui = await fetch(cfg.userinfo_endpoint, { headers: { Authorization: `Bearer ${tok.access_token}` }, signal: AbortSignal.timeout(10000) }); if (ui.ok) claims = { ...idc, ...(await ui.json()) }; } catch { /* the id_token alone is enough */ }
      }
      const name = oidcUserName(claims);
      if (!name) return ssoPage(res, 403, 'There is no Juice account for you (or the server is full).');
      oidcSweep();
      const code = b64u(crypto.randomBytes(24));
      oidcCodes.set(code, { token: newSession(name, req), name, exp: Date.now() + 60e3 });
      if (st.app) return ssoPage(res, 200, 'Signed in. Going back to the app…', `dk.maidev.juice://sso?code=${code}`);
      res.writeHead(302, { Location: `/?sso=${code}`, 'Cache-Control': 'no-store' });
      return res.end();
    } catch (e) { console.warn('sso callback:', (e as Error).message); return ssoPage(res, 502, 'Sign-in failed. Please try again.'); }
  }

  if (OIDC_ON && p === '/api/auth/oidc/exchange' && m === 'POST') {
    const { code = '' } = await readJson(req);
    const c = oidcCodes.get(String(code));
    oidcCodes.delete(String(code));
    if (!c || c.exp < Date.now()) return json(res, 400, { error: 'sign-in expired, try again' });
    return json(res, 200, { token: c.token, user: { name: c.name } });
  }

  if (p === '/api/auth/login' && m === 'POST') {
    const ip = clientIp(req);
    const f = fails.get(ip);
    if (f && f.n >= 10 && Date.now() - f.t < 10 * 60e3) return json(res, 429, { error: 'too many attempts, try later' });
    const { username = '', password = '' } = await readJson(req);
    if (!checkLogin(String(username), String(password))) {
      fails.set(ip, { n: (f && Date.now() - f.t < 10 * 60e3 ? f.n : 0) + 1, t: Date.now() });
      return json(res, 401, { error: 'bad credentials' });
    }
    fails.delete(ip);
    const name = String(username).trim().toLowerCase();
    return json(res, 200, { token: newSession(name, req), user: { name } });
  }

  if (p === '/api/auth/register' && m === 'POST') {
    if (!INVITE) return json(res, 403, { error: 'sign-up is disabled' });
    const ip = clientIp(req);
    const f = fails.get('reg:' + ip);
    if (f && f.n >= 10 && Date.now() - f.t < 10 * 60e3) return json(res, 429, { error: 'too many attempts, try later' });
    const { username = '', password = '', inviteCode = '' } = await readJson(req);
    const a = crypto.createHash('sha256').update(String(inviteCode)).digest();
    const b = crypto.createHash('sha256').update(INVITE).digest();
    if (!crypto.timingSafeEqual(a, b)) {
      fails.set('reg:' + ip, { n: (f && Date.now() - f.t < 10 * 60e3 ? f.n : 0) + 1, t: Date.now() });
      return json(res, 403, { error: 'invalid invite code' });
    }
    const total = new Set([...USERS.keys(), ...all('SELECT name FROM users').map((r) => r.name as string)]).size;
    if (total >= MAX_USERS) return json(res, 403, { error: 'this server is full – no more accounts allowed' });
    const name = String(username).trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(name)) return json(res, 400, { error: 'username: 3-24 letters, digits, . _ -' });
    if (String(password).length < 8) return json(res, 400, { error: 'password must be at least 8 characters' });
    if (USERS.has(name) || get('SELECT name FROM users WHERE name=?', name)) return json(res, 409, { error: 'username taken' });
    const salt = crypto.randomBytes(16).toString('hex');
    run('INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?)', name, salt, crypto.scryptSync(String(password), salt, 32).toString('hex'), Date.now());
    return json(res, 201, { token: newSession(name, req), user: { name } });
  }

  const isMedia = (m === 'GET' || m === 'HEAD') && (/^\/api\/tracks\/[0-9a-f]+\/(stream|cover)$/.test(p) || p === '/api/artists/image');
  const k = url.searchParams.get('k');
  const user = isMedia && k ? mediaUser(k) : authUser(req, url, isMedia);
  if (!user) return json(res, 401, { error: 'unauthorized' });
  const myHash = callerHash(req, url, false);
  if (p === '/api/auth/media' && m === 'GET') return json(res, 200, { key: mediaKey(myHash) });

  if (p === '/api/auth/logout' && m === 'POST') {
    run('DELETE FROM sessions WHERE token=?', myHash);
    return json(res, 200, { ok: true });
  }

  if (p === '/api/auth/password' && m === 'POST') {
    if (OIDC_ON) return json(res, 403, { error: `Passwords are managed in ${OIDC_NAME}` });
    const { current = '', next = '' } = await readJson(req);
    const ip = clientIp(req), f = fails.get('pw:' + user);
    if (f && f.n >= 10 && Date.now() - f.t < 10 * 60e3) return json(res, 429, { error: 'too many attempts, try later' });
    if (!checkLogin(user, String(current))) {
      fails.set('pw:' + user, { n: (f && Date.now() - f.t < 10 * 60e3 ? f.n : 0) + 1, t: Date.now() });
      return json(res, 403, { error: 'current password is wrong' });
    }
    if (String(next).length < 8) return json(res, 400, { error: 'new password must be at least 8 characters' });
    fails.delete('pw:' + user); void ip;
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(String(next), salt, 32).toString('hex');
    run('INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?) ON CONFLICT(name) DO UPDATE SET salt=excluded.salt, hash=excluded.hash', user, salt, hash, Date.now());
    run('DELETE FROM sessions WHERE user=? AND token<>?', user, myHash);
    return json(res, 200, { ok: true });
  }
  if (p === '/api/auth/sessions' && m === 'GET') {
    const mine = sid(myHash);
    return json(res, 200, all('SELECT token,device,ip,created,seen FROM sessions WHERE user=? ORDER BY seen DESC', user)
      .map((r) => ({ id: sid(r.token), device: r.device ?? 'Unknown device', ip: r.ip ?? '', created: r.created, seen: r.seen ?? r.created, current: sid(r.token) === mine })));
  }
  if (p === '/api/auth/sessions' && m === 'DELETE') {
    run('DELETE FROM sessions WHERE user=? AND token<>?', user, myHash);
    return json(res, 200, { ok: true });
  }
  mm0 = p.match(/^\/api\/auth\/sessions\/([0-9a-f]{16})$/);
  if (mm0 && m === 'DELETE') {
    run('DELETE FROM sessions WHERE user=? AND substr(token,1,16)=?', user, mm0[1]);
    return json(res, 200, { ok: true });
  }

  // Play history: the app reports a song once it has really been listened to (30 s or the whole song).
  if (p === '/api/plays' && m === 'POST') {
    const { trackId = '', key, secs, at } = await readJson(req);
    if (!get('SELECT id FROM tracks WHERE id=?', String(trackId))) return json(res, 404, { error: 'unknown track' });
    const sec = typeof secs === 'number' && isFinite(secs) && secs >= 0 ? Math.min(secs, 86400) : null;
    if (typeof key === 'string' && key && key.length <= 64) {
      // newer apps: one play = one key; the app sends the listened time again as it grows (also after being offline)
      const row = get('SELECT id FROM plays WHERE user=? AND pkey=?', user, key);
      if (row) { if (sec != null) run('UPDATE plays SET secs=MAX(IFNULL(secs,0),?) WHERE id=?', sec, row.id); }
      else {
        const when = typeof at === 'number' && isFinite(at) ? Math.min(Date.now(), Math.max(Date.now() - 60 * 864e5, at)) : Date.now();
        run('INSERT INTO plays(user,trackId,at,secs,pkey) VALUES(?,?,?,?,?)', user, String(trackId), when, sec, key);
      }
      return json(res, 200, { ok: true });
    }
    const last = get('SELECT trackId,at FROM plays WHERE user=? ORDER BY id DESC LIMIT 1', user);
    if (!(last && last.trackId === trackId && Date.now() - last.at < 20e3)) run('INSERT INTO plays(user,trackId,at) VALUES(?,?,?)', user, String(trackId), Date.now());
    return json(res, 200, { ok: true });
  }
  // Where the user stopped in a Audiobook: one row per user and track. Near the end counts as finished and is dropped.
  if (p === '/api/positions' && m === 'GET') {
    return json(res, 200, Object.fromEntries(all('SELECT trackId,pos,at FROM positions WHERE user=? ORDER BY at DESC', user).map((r) => [r.trackId, { pos: r.pos, at: r.at }])));
  }
  if (p === '/api/positions' && m === 'PUT') {
    const { trackId = '', pos = 0 } = await readJson(req);
    const t = get('SELECT duration FROM tracks WHERE id=?', String(trackId));
    if (!t) return json(res, 404, { error: 'unknown track' });
    const at = Math.max(0, Number(pos) || 0);
    if (at < 5 || at > (t.duration as number) - 10) run('DELETE FROM positions WHERE user=? AND trackId=?', user, String(trackId));
    else run('INSERT INTO positions(user,trackId,pos,at) VALUES(?,?,?,?) ON CONFLICT(user,trackId) DO UPDATE SET pos=excluded.pos,at=excluded.at', user, String(trackId), at, Date.now());
    return json(res, 200, { ok: true });
  }
  if (p === '/api/lyrics/sources' && m === 'GET') return json(res, 200, Object.fromEntries(all('SELECT trackId,source FROM lyrics').map((r) => [r.trackId, r.source])));
  if (p === '/api/lyrics/auto/redo' && m === 'POST') {
    if (asrOff) return json(res, 503, { error: 'automatic lyrics are not available on this server' });
    const ids = all("SELECT l.trackId id FROM lyrics l JOIN tracks t ON t.id=l.trackId WHERE l.source='auto' AND COALESCE(t.audiobook,0)=0 AND t.duration BETWEEN 20 AND 900").map((r) => r.id as string);
    for (const id of ids) { asrRedo.add(id); recogniseLater(id); }
    return json(res, 202, { queued: ids.length });
  }
  if (p === '/api/lyrics/auto' && m === 'GET') {
    return json(res, 200, { enabled: !asrOff, waiting: asrQueue.size + alignJobs.size + (asrBusy ? 1 : 0), working: asrBusy ? get('SELECT title FROM tracks WHERE id=?', asrBusy)?.title ?? null : null });
  }
  if (p === '/api/wrapped' && m === 'GET') return json(res, 200, wrapped(user));
  if (p === '/api/home' && m === 'GET') {
    const recent = all('SELECT trackId, MAX(at) at FROM plays WHERE user=? GROUP BY trackId ORDER BY at DESC LIMIT 40', user).map((r) => r.trackId as string);
    const top = all('SELECT trackId, COUNT(*) n FROM plays WHERE user=? AND at>? GROUP BY trackId ORDER BY n DESC, MAX(at) DESC LIMIT 30', user, Date.now() - 30 * 864e5)
      .map((r) => r.trackId as string);
    return json(res, 200, { recent, top, plays: (get('SELECT COUNT(*) n FROM plays WHERE user=?', user)?.n as number) ?? 0, wrapped: wrappedYear() });
  }

  if (p === '/api/tracks' && m === 'GET') return json(res, 200, all('SELECT * FROM tracks ORDER BY artist, album, discNo, trackNo, title').map(trackJson));
  if (p === '/api/feedback' && m === 'POST') {
    const b = await readJson(req);
    const text = String(b.text ?? '').trim().slice(0, 4000);
    const kind = KINDS.includes(b.kind) ? b.kind : 'other';
    if (text.length < 3) return json(res, 400, { error: 'please write a few words' });
    const meta: Record<string, unknown> = {};
    for (const k of ['screen', 'version', 'platform', 'nowPlaying', 'device']) if (b[k]) meta[k] = String(b[k]).slice(0, 200);
    let sig: string | null = null;
    if (kind === 'crash') {
      // Automatic crash reports: one per distinct error (same error again only bumps a counter), and a hard cap so a crash loop can't flood GitHub.
      sig = crypto.createHash('sha1').update(String(b.signature ?? text.split('\n').slice(0, 2).join('|'))).digest('hex').slice(0, 16);
      const seen = get('SELECT id,issue FROM feedback WHERE sig=?', sig);
      if (seen) { run("UPDATE feedback SET meta=json_set(meta,'$.repeats',COALESCE(json_extract(meta,'$.repeats'),1)+1) WHERE id=?", seen.id); return json(res, 200, { ok: true, duplicate: true }); }
      while (crashLog.length && Date.now() - crashLog[0] > 864e5) crashLog.shift();
      if (crashLog.length >= 20) return json(res, 429, { error: 'crash report limit reached' });
      crashLog.push(Date.now());
    }
    const id = Number(run('INSERT INTO feedback(user,kind,text,meta,created,sig) VALUES(?,?,?,?,?,?)', user, kind, text, JSON.stringify(meta), Date.now(), sig).lastInsertRowid);
    let issue: string | undefined;
    if (ISSUES_ON) {
      try { issue = await createIssue(id, user, kind, text, meta); run('UPDATE feedback SET issue=? WHERE id=?', issue, id); }
      catch (e) { console.warn('feedback -> issue failed:', (e as Error).message); }
    }
    return json(res, 201, { ok: true, id, issue });
  }
  if (p === '/api/feedback.md' && m === 'GET') {
    const md = all('SELECT * FROM feedback ORDER BY id DESC').map((r) =>
      `## #${r.id} [${r.kind}] from ${r.user} – ${new Date(r.created).toISOString()}\n${Object.entries(JSON.parse(r.meta ?? '{}')).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n${r.text}\n${r.issue ? `\nIssue: ${r.issue}\n` : ''}`).join('\n---\n\n');
    res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
    return res.end(md || 'No feedback yet.\n');
  }
  if (p === '/api/artist-images' && m === 'GET') return json(res, 200, Object.fromEntries(all('SELECT key,rev FROM artist_images').map((r) => [r.key, r.rev])));
  if (p === '/api/artists/image') {
    const key = (url.searchParams.get('key') ?? '').slice(0, 200);
    if (!key) return json(res, 400, { error: 'missing key' });
    const file = (ext: string) => path.join(DATA, 'artists', crypto.createHash('sha1').update(key).digest('hex') + ext);
    const row = get('SELECT ext FROM artist_images WHERE key=?', key);
    if (m === 'GET') {
      if (!row) return json(res, 404, { error: 'no picture' });
      const f = file(row.ext);
      return sendFile(req, res, f, row.ext === '.png' ? 'image/png' : 'image/jpeg', fs.statSync(f));
    }
    if (m === 'PUT') {
      try {
        const data = await readBuffer(req, 12 * 1024 * 1024);
        const png = data.subarray(0, 4).toString('hex') === '89504e47', jpg = data.subarray(0, 3).toString('hex') === 'ffd8ff';
        if (!png && !jpg) return json(res, 400, { error: 'not a PNG or JPEG image' });
        for (const e of ['.jpg', '.png']) await fsp.rm(file(e), { force: true });
        await fsp.writeFile(file(png ? '.png' : '.jpg'), data);
        const rev = Date.now();
        run('INSERT INTO artist_images(key,ext,rev) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET ext=excluded.ext,rev=excluded.rev', key, png ? '.png' : '.jpg', rev);
        return json(res, 200, { ok: true, rev });
      } catch (e) { return json(res, 400, { error: (e as Error).message }); }
    }
    if (m === 'DELETE') {
      for (const e of ['.jpg', '.png']) await fsp.rm(file(e), { force: true });
      run('DELETE FROM artist_images WHERE key=?', key);
      return json(res, 200, { ok: true });
    }
  }
  if (p === '/api/tracks' && m === 'PATCH') {
    const b = await readJson(req);
    const ids: string[] = Array.isArray(b.ids) ? b.ids.map(String) : [];
    const { ids: _i, ...fields } = b;
    for (const id of ids) if (get('SELECT id FROM tracks WHERE id=?', id)) editTrack(id, fields);
    return json(res, 200, all(`SELECT * FROM tracks WHERE id IN (${ids.map(() => '?').join(',') || "''"})`, ...ids).map(trackJson));
  }
  if (p === '/api/rescan' && m === 'POST') { // waits for the scan (the app then shows what changed); a very big first scan just answers "still running"
    const r = await Promise.race([rescan(), new Promise<null>((ok) => setTimeout(() => ok(null), 60e3))]);
    return json(res, r ? 200 : 202, r ? { done: true, ...r } : { started: true });
  }
  if (p === '/api/upload' && m === 'POST') return upload(req, res, user);
  if (p.startsWith('/api/upload/') && (await chunked(req, res, url, user, m))) return;


  let mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/(stream|cover)$/);
  if (mm && m === 'GET') {
    if (mm[2] === 'cover') return sendCover(req, res, mm[1]);
    const r = get('SELECT path FROM tracks WHERE id=?', mm[1]);
    if (!r) return json(res, 404, { error: 'not found' });
    const abs = path.join(MUSIC, r.path);
    try { return sendFile(req, res, abs, MIME[path.extname(abs).toLowerCase()] ?? 'application/octet-stream', await fsp.stat(abs)); }
    catch { return json(res, 404, { error: 'file missing' }); }
  }

  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/lyrics\/align$/);
  if (mm && m === 'GET') { // where is the "fit these lyrics to the song" job
    const id = mm[1];
    return json(res, 200, { state: alignFailed.has(id) ? 'failed' : alignJobs.has(id) || asrBusy === id ? 'working' : 'idle', message: alignFailed.get(id) ?? null });
  }
  if (mm && m === 'POST') {
    const id = mm[1];
    const t = get('SELECT duration FROM tracks WHERE id=?', id);
    if (!t) return json(res, 404, { error: 'not found' });
    if (asrOff) return json(res, 503, { error: 'automatic lyrics are not available on this server' });
    if (t.duration < 20 || t.duration > 1200) return json(res, 400, { error: 'only songs between 20 seconds and 20 minutes can be synced' });
    const row = get('SELECT text,synced,source FROM lyrics WHERE trackId=?', id);
    if (!row || row.source === 'auto') return json(res, 400, { error: 'save the lyrics first' });
    if (row.synced) return json(res, 409, { error: 'these lyrics already have times' });
    alignLater(id, row.text as string);
    return json(res, 202, { queued: true });
  }

  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/lyrics\/recognize$/);
  if (mm && m === 'POST') {
    const t = get('SELECT audiobook,duration FROM tracks WHERE id=?', mm[1]);
    if (!t) return json(res, 404, { error: 'not found' });
    if (t.audiobook) return json(res, 400, { error: 'Audiobooks get no lyrics' });
    if (t.duration < 20 || t.duration > 900) return json(res, 400, { error: 'only songs between 20 seconds and 15 minutes are recognised' });
    if (asrOff) return json(res, 503, { error: 'automatic lyrics are not available on this server' });
    const cur = await findLyrics(mm[1]);
    if (cur && cur.source !== 'auto') return json(res, 409, { error: 'this song already has lyrics' }); // own text is never replaced
    run('UPDATE tracks SET asrTried=NULL WHERE id=?', mm[1]);
    asrRedo.add(mm[1]);
    recogniseLater(mm[1]);
    return json(res, 202, { queued: true });
  }

  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)\/(cover|lyrics|lyrics\/lookup)$/);
  if (mm && ['PUT', 'POST', 'DELETE', 'GET'].includes(m) && !(mm[2] === 'cover' && m === 'GET')) {
    const id = mm[1];
    if (!get('SELECT id FROM tracks WHERE id=?', id)) return json(res, 404, { error: 'not found' });
    if (mm[2] === 'cover' && m === 'PUT') {
      try {
        const data = await readBuffer(req, 12 * 1024 * 1024);
        const given = (url.searchParams.get('ids') ?? '').split(',').filter((x) => /^[0-9a-f]+$/.test(x));
        const ids = url.searchParams.get('album') === '1' && given.length
          ? [...new Set([id, ...given])].filter((x) => get('SELECT id FROM tracks WHERE id=?', x)) // the songs the app shows for this album
          : url.searchParams.get('album') === '1'
          ? all('SELECT id FROM tracks WHERE album=? AND artist=?', get('SELECT album FROM tracks WHERE id=?', id)!.album, get('SELECT artist FROM tracks WHERE id=?', id)!.artist).map((r) => r.id as string)
          : [id];
        for (const t of ids) await setCover(t, data);
        return json(res, 200, { ok: true, ids });
      } catch (e) { return json(res, 400, { error: (e as Error).message }); }
    }
    if (mm[2] === 'lyrics' && m === 'GET') { const l = await findLyrics(id); return l ? json(res, 200, l) : json(res, 404, { error: 'no lyrics' }); }
    if (mm[2] === 'lyrics' && m === 'PUT') {
      const { text = '' } = await readJson(req);
      const t = String(text).trim().slice(0, 100000);
      if (!t) { run('DELETE FROM lyrics WHERE trackId=?', id); return json(res, 200, { ok: true }); }
      run('INSERT INTO lyrics(trackId,text,synced,source) VALUES(?,?,?,?) ON CONFLICT(trackId) DO UPDATE SET text=excluded.text,synced=excluded.synced,source=excluded.source', id, t, isSynced(t) ? 1 : 0, 'user');
      return json(res, 200, { text: t, synced: isSynced(t), source: 'user' });
    }
    if (mm[2] === 'lyrics' && m === 'DELETE') { run('DELETE FROM lyrics WHERE trackId=?', id); return json(res, 200, { ok: true }); }
    if (mm[2] === 'lyrics/lookup' && m === 'POST') {
      try {
        const l = await lookupLyrics(id);
        if (!l) return json(res, 404, { error: 'nothing found online' });
        run('INSERT INTO lyrics(trackId,text,synced,source) VALUES(?,?,?,?) ON CONFLICT(trackId) DO UPDATE SET text=excluded.text,synced=excluded.synced,source=excluded.source', id, l.text, l.synced ? 1 : 0, l.source);
        return json(res, 200, l);
      } catch { return json(res, 502, { error: 'lookup failed' }); }
    }
  }

  mm = p.match(/^\/api\/tracks\/([0-9a-f]+)$/);
  if (mm && m === 'PATCH') {
    if (!get('SELECT id FROM tracks WHERE id=?', mm[1])) return json(res, 404, { error: 'not found' });
    editTrack(mm[1], await readJson(req));
    return json(res, 200, trackJson(get('SELECT * FROM tracks WHERE id=?', mm[1])!));
  }
  if (mm && m === 'DELETE') {
    const r = get('SELECT path FROM tracks WHERE id=?', mm[1]);
    if (!r) return json(res, 404, { error: 'not found' });
    const abs = path.join(MUSIC, r.path), base = abs.slice(0, abs.length - path.extname(abs).length);
    await fsp.rm(abs, { force: true });
    for (const e of ['.lrc', '.txt']) await fsp.rm(base + e, { force: true }); // lyrics files next to the song
    forgetTrack(mm[1]);
    artistMap = null;
    return json(res, 200, { ok: true });
  }

  if (p === '/api/playlists' && m === 'GET')
    return json(res, 200, all('SELECT id,name,trackIds,transition FROM playlists WHERE user=?', user).map((r) => ({ id: r.id, name: r.name, trackIds: JSON.parse(r.trackIds), transition: r.transition ? JSON.parse(r.transition) : undefined })));
  mm = p.match(/^\/api\/playlists\/([^/]+)$/);
  if (mm && m === 'PUT') {
    const b = await readJson(req);
    const tr = b.transition && b.transition.style === 'fade'
      ? JSON.stringify({ style: b.transition.style, secs: Math.max(1, Math.min(15, Number(b.transition.secs) || 6)) }) : null;
    run('INSERT INTO playlists(user,id,name,trackIds,transition) VALUES(?,?,?,?,?) ON CONFLICT(user,id) DO UPDATE SET name=excluded.name,trackIds=excluded.trackIds,transition=excluded.transition',
      user, decodeURIComponent(mm[1]), String(b.name ?? 'Playlist'), JSON.stringify(Array.isArray(b.trackIds) ? b.trackIds : []), tr);
    return json(res, 200, { ok: true });
  }
  if (mm && m === 'DELETE') { run('DELETE FROM playlists WHERE user=? AND id=?', user, decodeURIComponent(mm[1])); return json(res, 200, { ok: true }); }

  json(res, 404, { error: 'not found' });
}

const WEB_MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.json': 'application/json', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};
async function web(req: Req, res: Res, url: URL) {
  let f = path.join(WEB, path.normalize(decodeURIComponent(url.pathname)));
  if (!f.startsWith(WEB)) return json(res, 403, {});
  let st = await fsp.stat(f).catch(() => null);
  if (!st || st.isDirectory()) { f = path.join(WEB, 'index.html'); st = await fsp.stat(f).catch(() => null); }
  if (!st) return json(res, 404, { error: 'web app not bundled' });
  // The page itself (and anything not content-hashed) must be re-checked every time, or an app keeps showing the old version for a day.
  res.setHeader('Cache-Control', f.includes(path.sep + 'assets' + path.sep) ? 'public, max-age=31536000, immutable' : 'no-cache');
  sendFile(req, res, f, WEB_MIME[path.extname(f)] ?? 'application/octet-stream', st);
}

// Public (no login): the desktop app asks which version this server runs, and reloads its interface when it is newer.
// (The Android app is updated by BrochStore; the server no longer hands out an APK.)
const SERVER_VERSION = process.env.APP_VERSION || '';
async function appFiles(req: Req, res: Res, url: URL) {
  if (url.pathname !== '/app/latest.json' || !SERVER_VERSION) return json(res, 404, { error: 'not found' });
  res.setHeader('Cache-Control', 'no-store');
  return json(res, 200, { version: SERVER_VERSION });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length');
  // basic hardening: no MIME guessing, no framing (click-jacking), no URLs leaking to other sites via Referer
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url ?? '/', 'http://x');
  try {
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else if (url.pathname.startsWith('/app/')) await appFiles(req, res, url);
    else await web(req, res, url);
  } catch (e) {
    console.error(req.method, url.pathname, e);
    if (!res.headersSent) json(res, 500, { error: 'server error' });
  }
});
server.requestTimeout = 0; // large uploads
server.listen(PORT, () => console.log(`Juice listening on :${PORT}  music=${MUSIC} data=${DATA} users=${[...USERS.keys()].join(',') || '-'} signup=${OIDC_ON ? 'sso' : INVITE ? 'on' : 'off'} maxUsers=${MAX_USERS} feedback->${issueTarget}`));

rescan().catch(console.error);
setInterval(() => rescan().catch(console.error), 15 * 60e3);
