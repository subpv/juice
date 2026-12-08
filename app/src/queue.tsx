import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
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
  const tapY = useRef(0); // a vertical drag (scrolling) must not count as a tap on a row
  const cur = player.index.value;
  const q = player.queue.value;
  const upcoming = q.slice(cur + 1);
  const total = upcoming.reduce((s, t) => s + t.duration, 0);
  const close = () => (queueOpen.value = false);
  const grab = isPhone() ? dismissDown('.queue', close) : {};
  const panel = useRef<HTMLElement>(null);
  // Swipe down anywhere on the panel closes it – as long as the list is scrolled to the top (otherwise it just scrolls).
  useEffect(() => {
    const el = panel.current;
    if (!el || !isPhone()) return;
    let on = false, mode: '' | 'y' | 'n' = '', x0 = 0, y0 = 0, t0 = 0, dy = 0;
    const start = (e: TouchEvent) => {
      on = el.scrollTop <= 0 && !(e.target as HTMLElement).closest('.handle,.qhead');
      mode = ''; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); dy = 0;
    };
    const move = (e: TouchEvent) => {
      if (!on) return;
      dy = e.touches[0].clientY - y0;
      const dx = e.touches[0].clientX - x0;
      if (!mode && (Math.abs(dy) > 8 || Math.abs(dx) > 8)) mode = dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.2 && el.scrollTop <= 0 ? 'y' : 'n';
      if (mode !== 'y') return;
      e.preventDefault();
      el.style.transition = 'none'; el.style.translate = `0 ${Math.max(0, dy)}px`;
    };
    const end = () => {
      if (mode !== 'y') return;
      mode = '';
      el.style.transition = 'translate .25s cubic-bezier(.2,.8,.2,1)';
      if (dy > 110 || (dy > 30 && dy / Math.max(1, Date.now() - t0) > 0.5)) { el.style.translate = '0 100%'; setTimeout(close, 200); }
      else el.style.translate = '';
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
  }, []);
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
      <aside class="queue" ref={panel} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Queue">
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
                <button class="qplay" onPointerDown={(e) => (tapY.current = e.clientY)} onClick={(e) => { if (!justSwiped() && Math.abs(e.clientY - tapY.current) < 12) player.jump(cur + 1 + i); }} aria-label={`Play ${t.title}`}>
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
