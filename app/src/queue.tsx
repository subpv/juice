import { signal } from '@preact/signals';
import { useRef, useState } from 'preact/hooks';
import { Cover } from './components';
import * as I from './icons';
import { player } from './store';
import { fmt } from './util';
import { dismissDown, gesture, isPhone, justSwiped, swiped } from './gestures';

export const queueOpen = signal(false);
const ROW = 60; // px, keep in sync with .qrow height in styles.css

export function QueuePanel() {
  const [drag, setDrag] = useState<{ from: number; to: number; dy: number } | null>(null);
  const start = useRef(0);
  const cur = player.index.value;
  const q = player.queue.value;
  const upcoming = q.slice(cur + 1);
  const total = upcoming.reduce((s, t) => s + t.duration, 0);
  const close = () => (queueOpen.value = false);
  const grab = isPhone() ? dismissDown('.queue', close) : {};
  const rowSwipe = (i: number) => gesture({
    ignore: '.handle,.icon',
    move(el, axis, dx) { if (axis === 'x') { el.style.transition = 'none'; el.style.translate = `${Math.min(0, dx)}px 0`; el.style.opacity = String(1 - Math.min(0.6, Math.abs(dx) / 300)); } },
    end(el, axis, dx, _dy, fast) {
      el.style.transition = 'translate .22s var(--ease), opacity .22s'; el.style.opacity = '';
      if (axis === 'x' && (dx < -90 || (fast && dx < -30))) {
        swiped.at = Date.now(); el.style.translate = '-110% 0'; el.style.opacity = '0';
        setTimeout(() => { el.style.translate = ''; player.removeFromQueue(cur + 1 + i); }, 200);
      } else { if (axis === 'x') swiped.at = Date.now(); el.style.translate = ''; }
    },
  });

  const onDown = (e: PointerEvent, i: number) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = e.clientY;
    setDrag({ from: i, to: i, dy: 0 });
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    const dy = e.clientY - start.current;
    const to = Math.max(0, Math.min(upcoming.length - 1, drag.from + Math.round(dy / ROW)));
    setDrag({ ...drag, dy, to });
  };
  const onUp = () => {
    if (drag && drag.to !== drag.from) player.moveInQueue(cur + 1 + drag.from, cur + 1 + drag.to);
    setDrag(null);
  };
  const shift = (i: number) => {
    if (!drag || i === drag.from) return 0;
    if (drag.from < drag.to && i > drag.from && i <= drag.to) return -ROW;
    if (drag.from > drag.to && i < drag.from && i >= drag.to) return ROW;
    return 0;
  };

  return (
    <div class="scrim queue-scrim" onClick={close}>
      <aside class="queue" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Queue">
        <header class="qhead" {...grab}>
          <span class="grabber" aria-hidden="true" />
          <h2>Queue</h2>
          <span class="muted small">{upcoming.length ? `${upcoming.length} next · ${fmt(total)}` : 'nothing queued'}</span>
          <div class="grow" />
          {upcoming.length > 0 && <button class="link small" onClick={() => player.clearUpcoming()}>Clear</button>}
          <button class="icon" aria-label="Close queue" onClick={close}><I.Down size={26} /></button>
        </header>

        {q[cur] && (
          <>
            <div class="qlabel">Now playing</div>
            <div class="qrow now">
              <Cover src={q[cur].cover} size={44} />
              <div class="meta"><div class="title">{q[cur].title}</div><div class="muted small">{q[cur].artist}</div></div>
              {player.playing.value ? <span class="eq"><i /><i /><i /></span> : <I.Pause size={18} />}
            </div>
          </>
        )}

        <div class="qlabel">Next up</div>
        <div class="qlist" style={{ height: upcoming.length * ROW }}>
          {upcoming.map((t, i) => {
            const dragging = drag?.from === i;
            return (
              <div key={t.id + ':' + (cur + 1 + i)} class={'qrow' + (dragging ? ' dragging' : '')} style={{
                transform: `translateY(${dragging ? drag!.dy : shift(i)}px)`, transition: dragging ? 'none' : undefined, top: i * ROW,
              }} {...rowSwipe(i)}>
                <button class="qplay" onClick={() => { if (!justSwiped()) player.jump(cur + 1 + i); }} aria-label={`Play ${t.title}`}>
                  <Cover src={t.cover} size={44} />
                  <div class="meta"><div class="title">{t.title}</div><div class="muted small">{t.artist}</div></div>
                </button>
                <span class="muted small dur">{fmt(t.duration)}</span>
                <button class="icon" aria-label="Remove from queue" onClick={() => player.removeFromQueue(cur + 1 + i)}><I.X size={18} /></button>
                <span class="handle" role="button" aria-label="Drag to reorder"
                  onPointerDown={(e) => onDown(e, i)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}><I.Grip size={20} /></span>
              </div>
            );
          })}
        </div>
        {!upcoming.length && <p class="muted empty small">Use “Add to queue” or “Play next” in a song’s ⋮ menu.</p>}
      </aside>
    </div>
  );
}
