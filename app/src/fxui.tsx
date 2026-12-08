import { signal } from '@preact/signals';
import { EQ_LABELS, EQ_PRESETS, eqGains, eqOn } from './fx';
import { playlists, setPlaylistTransition } from './store';
import type { TransitionStyle } from './types';

/** Which playlist's DJ transition sheet is open. */
export const transitionFor = signal<string | null>(null);

const STYLES: { id: '' | TransitionStyle; name: string; hint: string }[] = [
  { id: '', name: 'Default', hint: 'Uses the crossfade from Settings (or none).' },
  { id: 'fade', name: 'Smooth blend', hint: 'One song fades out while the next fades in.' },
  { id: 'filter', name: 'Filter sweep', hint: 'The old song gets muffled while the next opens up – a classic DJ move.' },
  { id: 'echo', name: 'Echo out', hint: 'The old song drops out in an echo trail as the next one comes in.' },
];

export function TransitionSheet() {
  const id = transitionFor.value;
  if (!id) return null;
  const pl = playlists.value.find((p) => p.id === id);
  if (!pl) return null;
  const cur = pl.transition;
  const style = cur?.style ?? '';
  const secs = cur?.secs ?? 6;
  const close = () => (transitionFor.value = null);
  const set = (s: '' | TransitionStyle, n = secs) => setPlaylistTransition(id, s ? { style: s, secs: n } : undefined);
  return (
    <div class="dlg-scrim" onClick={close}>
      <div class="dlg tall" role="dialog" aria-modal="true" aria-label="Transitions" onClick={(e) => e.stopPropagation()}>
        <h3>Transitions</h3>
        <p class="muted small">How songs flow into each other when you play “{pl.name}”.</p>
        <div class="stylelist">
          {STYLES.map((s) => (
            <button type="button" class={'styleopt' + (style === s.id ? ' on' : '')} onClick={() => set(s.id)}>
              <b>{s.name}</b><span class="muted small">{s.hint}</span>
            </button>
          ))}
        </div>
        {style && (
          <label class="lenrow">Length <b>{secs} s</b>
            <input type="range" min={2} max={12} step={1} value={secs} style={{ '--p': `${((secs - 2) / 10) * 100}%` }}
              onInput={(e) => set(style as TransitionStyle, Number((e.target as HTMLInputElement).value))} />
          </label>
        )}
        <p class="muted small">Needs songs longer than three times the length. Filter sweep and echo use extra audio processing – if music stops when the screen is off, switch back to Smooth blend.</p>
        <div class="dlg-actions"><button type="button" class="pill" onClick={close}>Done</button></div>
      </div>
    </div>
  );
}

export function EqPanel() {
  const g = eqGains.value;
  return (
    <div class="eqpanel">
      <div class="setrow">
        <div><span>Equaliser</span><span class="muted small">Shape the sound: bass, vocals, treble.</span></div>
        <button class={'switch' + (eqOn.value ? ' on' : '')} role="switch" aria-checked={eqOn.value} aria-label="Equaliser" onClick={() => (eqOn.value = !eqOn.value)}><i /></button>
      </div>
      {eqOn.value && (
        <>
          <div class="chips">
            {Object.entries(EQ_PRESETS).map(([name, v]) => (
              <button class={'chip' + (v.every((x, i) => x === g[i]) ? ' on' : '')} onClick={() => (eqGains.value = [...v])}>{name}</button>
            ))}
          </div>
          <div class="eqbands">
            {g.map((v, i) => (
              <label class="eqband" key={i}>
                <span class="muted small">{EQ_LABELS[i]} Hz</span>
                <input type="range" min={-12} max={12} step={1} value={v} style={{ '--p': `${((v + 12) / 24) * 100}%` }}
                  onInput={(e) => { const n = [...g]; n[i] = Number((e.target as HTMLInputElement).value); eqGains.value = n; }} />
                <span class="small eqval">{v > 0 ? '+' : ''}{v}</span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
