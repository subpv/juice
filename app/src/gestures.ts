/** Small touch-gesture helper (pointer events). Handlers only act for touch/pen, never for a desktop mouse. */
export type Axis = 'x' | 'y' | '';

export interface GestureOpts {
  /** CSS selector of elements that should not start a gesture (buttons, sliders …) */
  ignore?: string;
  /** called while dragging, once the direction is clear */
  move?: (el: HTMLElement, axis: Axis, dx: number, dy: number) => void;
  /** called on release; fast = quick flick */
  end?: (el: HTMLElement, axis: Axis, dx: number, dy: number, fast: boolean) => void;
  /** long press (touch held still ~0.45 s) */
  hold?: (el: HTMLElement) => void;
}

export const isPhone = () => matchMedia('(max-width:800px)').matches;

export function gesture(o: GestureOpts) {
  let s: { x: number; y: number; t: number; axis: Axis } | null = null;
  let timer = 0;
  let held = false;
  const finish = (e: PointerEvent, cancel: boolean) => {
    if (!s) return;
    clearTimeout(timer);
    const { x, y, t, axis } = s;
    s = null;
    if (held) { held = false; return; }
    const dx = e.clientX - x, dy = e.clientY - y;
    const d = axis === 'x' ? Math.abs(dx) : Math.abs(dy);
    o.end?.(e.currentTarget as HTMLElement, cancel && !axis ? '' : axis, dx, dy, d / Math.max(1, Date.now() - t) > 0.5 && d > 30);
  };
  return {
    onPointerDown(e: PointerEvent) {
      if (e.pointerType === 'mouse') return;
      if (o.ignore && (e.target as HTMLElement).closest(o.ignore)) return;
      s = { x: e.clientX, y: e.clientY, t: Date.now(), axis: '' };
      held = false;
      if (o.hold) { const el = e.currentTarget as HTMLElement; timer = window.setTimeout(() => { if (s && !s.axis) {
        held = true; swiped.at = Date.now(); o.hold!(el);
        // the click that follows lifting the finger must not hit whatever just opened (e.g. close the menu again)
        const kill = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); removeEventListener('click', kill, true); };
        addEventListener('click', kill, true);
        setTimeout(() => removeEventListener('click', kill, true), 8000);
      } }, 450); }
    },
    onPointerMove(e: PointerEvent) {
      if (!s) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
        s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        clearTimeout(timer);
        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }
      if (s.axis) o.move?.(e.currentTarget as HTMLElement, s.axis, dx, dy);
    },
    onPointerUp: (e: PointerEvent) => finish(e, false),
    onPointerCancel: (e: PointerEvent) => finish(e, true),
  };
}

/** Swipe down on `handle` to dismiss the panel it belongs to (`panelSel` = closest ancestor). */
export function dismissDown(panelSel: string, onClose: () => void) {
  const panel = (el: HTMLElement) => (el.closest(panelSel) as HTMLElement) ?? el;
  return gesture({
    ignore: 'button,input',
    move(el, axis, _dx, dy) {
      if (axis !== 'y') return;
      const p = panel(el);
      p.style.transition = 'none';
      p.style.translate = `0 ${Math.max(0, dy)}px`;
    },
    end(el, axis, _dx, dy, fast) {
      const p = panel(el);
      p.style.transition = 'translate .25s cubic-bezier(.2,.8,.2,1)';
      if (axis === 'y' && (dy > 110 || (fast && dy > 30))) {
        p.style.translate = '0 100%';
        setTimeout(onClose, 200);
      } else p.style.translate = '';
    },
  });
}

/** Swallow the click that follows a swipe so it doesn't also trigger a tap action. */
export const swiped = { at: 0 };
export const justSwiped = () => Date.now() - swiped.at < 350;

/** Tiny haptic tick (Android WebView supports vibrate). */
export const buzz = (ms = 10) => { try { navigator.vibrate?.(ms); } catch { /* ignore */ } };


/** Horizontal shelf: native vertical scrolling always wins (touch-action: pan-y); sideways drags are handled here, with momentum. */
export function shelfScroll(el: HTMLElement | null) {
  const h = el as (HTMLElement & { __sh?: boolean }) | null;
  if (!h || h.__sh) return;
  h.__sh = true;
  let id = -1, x0 = 0, y0 = 0, sl = 0, mode: '' | 'x' | 'y' = '', lastX = 0, lastT = 0, v = 0, raf = 0, endedAt = 0;
  h.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    cancelAnimationFrame(raf);
    id = e.pointerId; x0 = lastX = e.clientX; y0 = e.clientY; sl = h.scrollLeft; mode = ''; v = 0; lastT = e.timeStamp;
  });
  h.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!mode) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.6) { mode = 'x'; try { h.setPointerCapture(id); } catch { /* ignore */ } }
      else if (Math.abs(dy) > 8) mode = 'y';
    }
    if (mode !== 'x') return;
    h.scrollLeft = sl - dx;
    const dt = e.timeStamp - lastT;
    if (dt > 0) v = 0.8 * v + 0.2 * ((lastX - e.clientX) / dt);
    lastX = e.clientX; lastT = e.timeStamp;
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    if (mode !== 'x') return;
    endedAt = Date.now();
    const step = () => { h.scrollLeft += v * 16; v *= 0.95; if (Math.abs(v) > 0.03) raf = requestAnimationFrame(step); };
    if (Math.abs(v) > 0.1) raf = requestAnimationFrame(step);
  };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  // a drag must not count as a tap on the card under the finger
  h.addEventListener('click', (e) => { if (Date.now() - endedAt < 300) { e.stopPropagation(); e.preventDefault(); } }, true);
}
