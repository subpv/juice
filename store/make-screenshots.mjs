// Start with `node store/make-screenshots.mjs` from the repo root (after `cd app && npx vite build` and `cd server && npm run build`; needs ffmpeg and Playwright).
//
// Makes the BrochStore pictures: store/screenshots/01…06 (Pixel 7, portrait) and store/icon.png.
// Everything shown is invented sample data (artists, songs, covers, lyrics); artists show their album cover; nothing comes from a real server.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'store', 'screenshots');
const PORT = 8123, BASE = `http://localhost:${PORT}`;
const USER = 'Alex', PASS = 'sample-password-1';
const MAX_BYTES = 1_000_000;

for (const f of ['server/dist/server.mjs', 'app/dist/index.html']) {
  if (!fs.existsSync(path.join(ROOT, f))) throw new Error(`${f} is missing: build the server and the app first`);
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'juice-shots-'));
const MUSIC = path.join(TMP, 'music'), DATA = path.join(TMP, 'data');
fs.mkdirSync(MUSIC); fs.mkdirSync(DATA);

// ---------- invented sample library ----------
// cover: [colour 1, colour 2, style]
const ALBUMS = [
  { artist: 'Mira Solé', album: 'Golden Hour', year: 2025, genre: 'Pop', cover: ['#ff9a3c', '#ff3c6e', 'sun'],
    songs: [['Sunday Drive', 204], ['Marigold', 187], ['Slow Dance', 231], ['Honey', 176], ['Coastline', 215]] },
  { artist: 'The Velvet Harbor', album: 'Low Tide', year: 2024, genre: 'Indie', cover: ['#1d4e89', '#7ad3d6', 'waves'],
    songs: [['Lighthouse', 226], ['Salt & Silver', 198], ['Undertow', 243], ['Paper Boats', 189]] },
  { artist: 'Nordlicht', album: 'Polarnacht', year: 2025, genre: 'Electronic', cover: ['#0b1d3a', '#41e2a2', 'aurora'],
    songs: [['Kaltes Feuer', 252], ['Eisblau', 214], ['Bis der Morgen kommt', 268], ['Sternenstaub', 201]] },
  { artist: 'Lumen Park', album: 'Satellites', year: 2023, genre: 'Synthpop', cover: ['#2a0f4f', '#ff5fd2', 'rings'],
    songs: [['Orbit', 207], ['Static Hearts', 193], ['Satellites', 238], ['Afterglow', 222]] },
  { artist: 'Kai Brenner', album: 'Neonstadt', year: 2024, genre: 'Hip-Hop', cover: ['#141414', '#f7d23e', 'grid'],
    songs: [['Nachtbus', 181], ['Neonstadt', 199], ['Funkenflug', 174]] },
  { artist: 'Juno Vale', album: 'Wildflowers', year: 2022, genre: 'Folk', cover: ['#2f5d3a', '#f2c6a0', 'petals'],
    songs: [['Wildflowers', 213], ['Riverbend', 241], ['Fireflies', 196]] },
];
const BOOK = { artist: 'Lena Asmus', album: 'Die Reise zum Leuchtturm', year: 2021, genre: 'Hörbuch', cover: ['#3b2a1a', '#e9b872', 'book'],
  songs: [['Kapitel 1 – Aufbruch', 1260], ['Kapitel 2 – Der Sturm', 1415], ['Kapitel 3 – Die Insel', 1338]] };
const LYRICS = `[00:00.50]♪
[00:12.40]The harbour lights are calling me home
[00:17.80]Over the water, I'm not alone
[00:23.10]Every wave is a letter you wrote
[00:28.60]Folded like paper, I keep it afloat
[00:34.20]♪
[00:39.90]Shine on, lighthouse, shine on
[00:45.30]Carry me back where the night is gone
[00:50.70]Shine on, lighthouse, shine on
[00:56.20]I'll find the shore when the morning's come
[01:02.00]Salt in my hair and the wind in my sails
[01:07.40]Following stars when the compass fails
[01:12.90]Shine on, lighthouse, shine on
[01:18.30]Shine on`;

// ---------- helpers ----------
let token = '';
const api = async (method, p, body, raw) => {
  const r = await fetch(BASE + p, { method, headers: { Authorization: `Bearer ${token}`, ...(raw ? { 'Content-Type': raw } : body ? { 'Content-Type': 'application/json' } : {}) }, body: raw ? body : body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${await r.text()}`);
  return r.headers.get('content-type')?.includes('json') ? r.json() : r.text();
};
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

function makeAudio(file, a, title, no, secs) {
  // silent audio of the right length, with normal tags
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', String(secs), '-c:a', 'libmp3lame', '-b:a', '16k',
    '-metadata', `title=${title}`, '-metadata', `artist=${a.artist}`, '-metadata', `album=${a.album}`, '-metadata', `track=${no}`,
    '-metadata', `date=${a.year}`, '-metadata', `genre=${a.genre}`, file]);
}

// Album covers are drawn in the browser (canvas), so no picture files are needed.
async function drawPictures(browser) {
  const page = await browser.newPage();
  const draw = (spec) => page.evaluate(async ([c1, c2, style]) => {
    const S = 800, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const g = cv.getContext('2d');
    let rnd = [...(c1 + c2 + style)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const r = () => ((rnd = (rnd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const lin = g.createLinearGradient(0, 0, S, S); lin.addColorStop(0, c1); lin.addColorStop(1, c2);
    g.fillStyle = lin; g.fillRect(0, 0, S, S);
    if (style === 'sun') {
      const rg = g.createRadialGradient(S / 2, S * 0.62, 10, S / 2, S * 0.62, S * 0.32); rg.addColorStop(0, '#fff3b0'); rg.addColorStop(1, 'rgba(255,220,120,.0)');
      g.fillStyle = rg; g.fillRect(0, 0, S, S); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(S / 2, S * 0.62, S * 0.16, 0, 7); g.fill();
      g.fillStyle = 'rgba(80,10,40,.55)'; for (let i = 0; i < 5; i++) g.fillRect(0, S * (0.72 + i * 0.06), S, S * 0.025 + i * 3);
    } else if (style === 'waves') {
      for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(255,255,255,${0.12 + k * 0.06})`; g.lineWidth = 10; g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, S * 0.3 + k * 60 + Math.sin(x / 70 + k) * 22); g.stroke(); }
      g.fillStyle = '#fff'; g.fillRect(S * 0.7, S * 0.12, 26, 120); g.fillStyle = '#ffd36b'; g.fillRect(S * 0.7 - 6, S * 0.1, 38, 26);
    } else if (style === 'aurora') {
      for (let k = 0; k < 5; k++) { const lg = g.createLinearGradient(0, 0, 0, S); lg.addColorStop(0, 'rgba(65,226,162,0)'); lg.addColorStop(0.5, `rgba(${k % 2 ? '120,140,255' : '65,226,162'},.45)`); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(0, S * 0.2 + k * 40); for (let x = 0; x <= S; x += 10) g.lineTo(x, S * 0.25 + k * 40 + Math.sin(x / 120 + k * 1.7) * 90); g.lineTo(S, S * 0.75); g.lineTo(0, S * 0.75); g.fill(); }
      g.fillStyle = '#06101f'; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= S; x += 40) g.lineTo(x, S * 0.82 - (x % 120 === 0 ? 60 : 20) * r()); g.lineTo(S, S); g.fill();
      g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) g.fillRect(r() * S, r() * S * 0.5, 2, 2);
    } else if (style === 'rings') {
      g.lineWidth = 6; for (let k = 1; k < 9; k++) { g.strokeStyle = `rgba(255,${120 + k * 15},230,${0.9 - k * 0.09})`; g.beginPath(); g.ellipse(S / 2, S / 2, k * 46, k * 18, -0.4, 0, 7); g.stroke(); }
      const rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, 90); rg.addColorStop(0, '#fff'); rg.addColorStop(1, '#ff5fd2'); g.fillStyle = rg; g.beginPath(); g.arc(S / 2, S / 2, 80, 0, 7); g.fill();
    } else if (style === 'grid') {
      g.strokeStyle = c2; g.lineWidth = 3; g.globalAlpha = 0.8;
      for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(S / 2, S * 0.45); g.lineTo(i * S / 15, S); g.stroke(); }
      for (let i = 0; i < 9; i++) { const y = S * 0.45 + Math.pow(i / 8, 2) * S * 0.55; g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = c2; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.fillText('NEON', S / 2, S * 0.34);
    } else if (style === 'petals') {
      for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S, s = 30 + r() * 50; g.fillStyle = ['#f2c6a0', '#e98a6f', '#f6e7c1', '#b5d99c'][i % 4]; for (let p = 0; p < 5; p++) { g.beginPath(); g.ellipse(x + Math.cos(p * 1.26) * s * 0.6, y + Math.sin(p * 1.26) * s * 0.6, s * 0.45, s * 0.25, p * 1.26, 0, 7); g.fill(); } g.fillStyle = '#f7d23e'; g.beginPath(); g.arc(x, y, s * 0.2, 0, 7); g.fill(); }
    } else if (style === 'book') {
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, S * 0.7, S, S * 0.3);
      g.fillStyle = '#f4e3c3'; g.fillRect(S * 0.46, S * 0.3, 60, S * 0.42); g.fillStyle = '#c0392b'; for (let i = 0; i < 4; i++) g.fillRect(S * 0.46, S * 0.36 + i * 70, 60, 26);
      g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(S * 0.46 + 30, S * 0.25); g.lineTo(S, S * 0.1); g.lineTo(S, S * 0.4); g.fill();
    }
    const b = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.9));
    return [...new Uint8Array(await b.arrayBuffer())];
  }, spec).then((a) => Buffer.from(a));
  const out = { covers: {} };
  for (const a of [...ALBUMS, BOOK]) out.covers[a.album] = await draw(a.cover);
  await page.close();
  return out;
}

async function makeIcon(browser) {
  // the real app icon (app/public/favicon.svg) on the launcher background colour, framed like the Android launcher icon
  const svg = fs.readFileSync(path.join(ROOT, 'app/public/favicon.svg'));
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;width:512px;height:512px;background:#0E0E11;display:grid;place-items:center"><img style="width:410px;height:410px" src="data:image/svg+xml;base64,${svg.toString('base64')}">`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(ROOT, 'store/icon.png') });
  await page.close();
}

// ---------- main ----------
const server = spawn(process.execPath, [path.join(ROOT, 'server/dist/server.mjs')], {
  cwd: path.join(ROOT, 'server'),
  env: { ...process.env, PORT: String(PORT), JUICE_USERS: `${USER}:${PASS}`, JUICE_MUSIC_DIR: MUSIC, JUICE_DATA_DIR: DATA, JUICE_WEB_DIR: path.join(ROOT, 'app/dist'),
    JUICE_TRANSCRIBE: '0', JUICE_WRAPPED_NOW: '2026-06-15T12:00:00Z', JUICE_GITEA_TOKEN: '', JUICE_INVITE_CODE: '' },
  stdio: 'ignore',
});
const browser = await chromium.launch();
try {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/api/auth/config')).ok) break; } catch { /* not up yet */ } await sleep(200); }
  token = (await api('POST', '/api/auth/login', { username: USER, password: PASS })).token;

  console.log('sample library …');
  const pics = await drawPictures(browser);
  await makeIcon(browser);
  const ids = {}; // title -> id
  for (const a of [...ALBUMS, BOOK]) {
    let first;
    for (const [n, [title, secs]] of a.songs.entries()) {
      const file = path.join(TMP, `${a.artist} - ${title}.mp3`.replace(/[\/&]/g, '_'));
      makeAudio(file, a, title, n + 1, secs);
      const fd = new FormData();
      fd.append('file', new Blob([fs.readFileSync(file)], { type: 'audio/mpeg' }), path.basename(file));
      fd.append('title', title); fd.append('artist', a.artist); fd.append('album', a.album);
      const r = await fetch(BASE + '/api/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      if (!r.ok) throw new Error('upload ' + r.status);
      const t = await r.json(); ids[title] = t.id; first ??= t.id;
      await api('PATCH', `/api/tracks/${t.id}`, { trackNo: n + 1, year: a.year, genre: a.genre });
    }
    await api('PUT', `/api/tracks/${first}/cover?album=1`, pics.covers[a.album], 'image/jpeg');
  }
  const bookIds = BOOK.songs.map(([t]) => ids[t]);
  await api('PATCH', '/api/tracks', { ids: bookIds, audiobook: true });
  await api('PUT', '/api/positions', { trackId: bookIds[1], pos: 512 });
  await api('PUT', `/api/tracks/${ids.Lighthouse}/lyrics`, { text: LYRICS, synced: true });
  const pl = (name, titles) => ({ name, trackIds: titles.map((t) => ids[t]) });
  await api('PUT', '/api/playlists/roadtrip', pl('Roadtrip', ['Sunday Drive', 'Nachtbus', 'Orbit', 'Coastline', 'Lighthouse', 'Riverbend', 'Satellites', 'Neonstadt']));
  await api('PUT', '/api/playlists/fokus', pl('Fokus', ['Eisblau', 'Sternenstaub', 'Afterglow', 'Undertow', 'Kaltes Feuer']));
  await api('PUT', '/api/playlists/abendruhe', pl('Abendruhe', ['Fireflies', 'Paper Boats', 'Slow Dance', 'Wildflowers', 'Bis der Morgen kommt']));
  await api('PUT', '/api/playlists/liked', pl('Liked Songs', ['Lighthouse', 'Marigold', 'Orbit', 'Kaltes Feuer', 'Fireflies', 'Nachtbus']));
  // listening history for Home ("Jump back in", top songs)
  const fav = ['Lighthouse', 'Marigold', 'Orbit', 'Kaltes Feuer', 'Sunday Drive', 'Nachtbus', 'Fireflies', 'Static Hearts', 'Eisblau', 'Honey', 'Salt & Silver', 'Riverbend'];
  const now = Date.now();
  let k = 0;
  for (const [i, t] of fav.entries()) for (let n = 0; n < 12 - i; n++) await api('POST', '/api/plays', { trackId: ids[t], key: `s${k++}`, secs: 150, at: now - (i * 7 + n * 13) * 3600e3 });

  console.log('screenshots …');
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(([base, tok, user]) => {
    if (!localStorage.getItem('juice.session')) localStorage.setItem('juice.session', JSON.stringify({ mode: 'server', serverUrl: base, token: tok, user }));
  }, [BASE, token, USER]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto(BASE);
  await page.waitForSelector('.shelf .card img');
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) if (/^\d\d\.(png|webp)$/.test(f)) fs.unlinkSync(path.join(OUT, f));

  let shot = 0;
  const settle = async () => {
    await page.waitForTimeout(400);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((ok) => { i.onload = i.onerror = ok; }))); });
    await page.waitForTimeout(1200); // entry animations
  };
  const save = async (what) => {
    await settle();
    const name = String(++shot).padStart(2, '0');
    let file = path.join(OUT, `${name}.png`);
    const png = await page.screenshot({ animations: 'disabled' });
    if (png.length <= MAX_BYTES) fs.writeFileSync(file, png);
    else { // too big: WebP via the browser's own encoder
      const webp = await page.evaluate(async (b64) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
        return c.toDataURL('image/webp', 0.9).split(',')[1];
      }, png.toString('base64'));
      file = path.join(OUT, `${name}.webp`); fs.writeFileSync(file, Buffer.from(webp, 'base64'));
    }
    console.log(`${path.relative(ROOT, file)}  ${what}  (${Math.round(fs.statSync(file).size / 1024)} KB)`);
  };
  const tab = async (label) => { await page.locator('.nav .pnav', { hasText: label }).click(); };

  // something is playing in all pictures: start the playlist "Roadtrip" at "Lighthouse"
  await tab('Library');
  await page.locator('.libbar').getByText('Playlists', { exact: true }).click();
  await page.locator('.card', { hasText: 'Roadtrip' }).first().click();
  await page.waitForSelector('.tracks .track:not(.thead)');
  await page.locator('.main:not(.pageghost) .track:not(.thead)', { hasText: 'Lighthouse' }).first().click();
  await page.waitForSelector('.playerbar');

  // 1 Home
  await tab('Home');
  await page.evaluate(() => document.querySelector('.main')?.scrollTo(0, 0));
  await save('Home');
  // 2 Now playing
  await page.locator('.playerbar').click({ position: { x: 120, y: 20 } });
  await page.waitForSelector('.nowplaying');
  // jump to the chorus (0:45), so the lyrics show a highlighted line
  const bar = page.locator('.nowplaying .scrubber');
  await bar.focus();
  for (let i = 0; i < 30 && Number(await bar.getAttribute('aria-valuenow')) < 44; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
  await bar.blur();
  await save('Now playing');
  // 3 Lyrics
  await page.locator('.nowplaying .lyrbtn').click();
  await save('Lyrics');
  await page.locator('.nowplaying .close').click();
  await page.waitForTimeout(500);
  // 4 Albums
  await tab('Library');
  await page.locator('.libbar').getByText('Albums', { exact: true }).click();
  await page.waitForSelector('.grid .card img');
  await save('Albums');
  // 5 Artist page
  await page.locator('.libbar').getByText('Artists', { exact: true }).click();
  await page.locator('.card', { hasText: 'Mira Solé' }).first().click();
  await page.waitForSelector('.tracks .track:not(.thead)');
  await save('Artist');
  // 6 Playlists
  await tab('Library');
  await page.locator('.libbar').getByText('Playlists', { exact: true }).click();
  await save('Playlists');
} finally {
  await browser.close();
  server.kill();
  fs.rmSync(TMP, { recursive: true, force: true });
}
