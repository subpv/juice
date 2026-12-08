import { effect, signal } from '@preact/signals';

/**
 * Optional audio effects (equaliser, DJ-style transitions) built on Web Audio.
 * The graph is only created when you use one of them – otherwise songs play straight through the plain <audio> element,
 * exactly as before. (Once an element is routed through the graph it stays routed; turning the equaliser off just flattens it.)
 */
export const EQ_FREQS = [60, 230, 910, 3600, 14000];
export const EQ_LABELS = ['60', '230', '910', '3.6k', '14k'];
export const EQ_PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0],
  'Bass boost': [6, 4, 1, 0, 0],
  'Treble boost': [0, 0, 1, 4, 6],
  Vocal: [-2, 0, 3, 3, 0],
  Loud: [5, 2, -1, 2, 5],
  Soft: [2, 1, 0, -2, -3],
};
const load = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T; } catch { return d; } };
export const eqOn = signal<boolean>(load('juice.eq.on', false));
export const eqGains = signal<number[]>(load('juice.eq.gains', [0, 0, 0, 0, 0]));
effect(() => { localStorage.setItem('juice.eq.on', JSON.stringify(eqOn.value)); localStorage.setItem('juice.eq.gains', JSON.stringify(eqGains.value)); });

export interface Deck { gain: GainNode; filter: BiquadFilterNode; send: GainNode }
let ctx: AudioContext | null = null;
let bands: BiquadFilterNode[] = [];
let master: GainNode;
let echoIn: GainNode;
const decks = new WeakMap<HTMLAudioElement, Deck>();

function ensure(): AudioContext {
  if (ctx) return ctx;
  const c = (ctx = new AudioContext());
  bands = EQ_FREQS.map((f, i) => {
    const b = c.createBiquadFilter();
    b.type = i === 0 ? 'lowshelf' : i === EQ_FREQS.length - 1 ? 'highshelf' : 'peaking';
    b.frequency.value = f; b.Q.value = 1; b.gain.value = 0;
    return b;
  });
  master = c.createGain();
  bands.reduce((a, b) => (a.connect(b), b)).connect(master);
  master.connect(c.destination);
  // echo bus: a short delay that feeds back on itself
  echoIn = c.createGain();
  const delay = c.createDelay(1.0); delay.delayTime.value = 0.34;
  const fb = c.createGain(); fb.gain.value = 0.5;
  const tone = c.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3800;
  echoIn.connect(delay); delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(master);
  applyEq();
  return c;
}

function applyEq() {
  if (!ctx) return;
  const g = eqOn.value ? eqGains.value : [0, 0, 0, 0, 0];
  g.forEach((v, i) => (bands[i].gain.value = v));
  master.gain.value = 10 ** (-Math.max(0, ...g) * 0.5 / 20); // leave headroom so boosts don't clip
}
effect(() => { eqOn.value; eqGains.value; applyEq(); });

/** Route an <audio> element through the effects graph (idempotent). Returns null if Web Audio is unavailable. */
export function attach(el: HTMLAudioElement): Deck | null {
  try {
    const have = decks.get(el);
    if (have) return have;
    const c = ensure();
    const src = c.createMediaElementSource(el);
    const gain = c.createGain();
    const filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = Math.min(22000, c.sampleRate / 2 - 100);
    const send = c.createGain(); send.gain.value = 0;
    src.connect(gain); gain.connect(filter); filter.connect(bands[0]);
    src.connect(send); send.connect(echoIn); // echo is tapped before the deck gain, so it keeps ringing while the dry signal fades
    const d = { gain, filter, send };
    decks.set(el, d);
    resume();
    return d;
  } catch { return null; }
}
export const deckOf = (el: HTMLAudioElement) => decks.get(el);
export function resume() { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }
export const now = () => ctx?.currentTime ?? 0;
export const topFreq = () => (ctx ? Math.min(22000, ctx.sampleRate / 2 - 100) : 20000);
document.addEventListener('visibilitychange', resume);
