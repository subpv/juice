/** Small touch-gesture helper (pointer events). Handlers only act for touch/pen, never for a desktop mouse. */
export type Axis = 'x' | 'y' | '';

export interface GestureOpts {
  /** CSS selector of elements that should not start a gesture (buttons, sliders …) */
  ignore?: string;
  /** called while dragging, once the direction is clear */
  move?: (el: HTMLElement, axis: Axis, dx: number, dy: number) => void;
  /** called on release; fast = quick flick */
  end?: (el: HTMLElement, axis: Axis, dx: number, dy: number, fast: boolean) => void;
}

export const isPhone = () => matchMedia('(max-width:800px)').matches;

export function gesture(o: GestureOpts) {
  let s: { x: number; y: number; t: number; axis: Axis } | null = null;
  const finish = (e: PointerEvent, cancel: boolean) => {
    if (!s) return;
    const { x, y, t, axis } = s;
    s = null;
    const dx = e.clientX - x, dy = e.clientY - y;
    const d = axis === 'x' ? Math.abs(dx) : Math.abs(dy);
    o.end?.(e.currentTarget as HTMLElement, cancel && !axis ? '' : axis, dx, dy, d / Math.max(1, Date.now() - t) > 0.5 && d > 30);
  };
  return {
    onPointerDown(e: PointerEvent) {
      if (e.pointerType === 'mouse') return;
      if (o.ignore && (e.target as HTMLElement).closest(o.ignore)) return;
      s = { x: e.clientX, y: e.clientY, t: Date.now(), axis: '' };
    },
    onPointerMove(e: PointerEvent) {
      if (!s) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
        s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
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
