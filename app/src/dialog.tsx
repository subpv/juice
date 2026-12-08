import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';

/** In-app replacements for the browser's ugly prompt()/confirm() boxes. */
interface Dlg {
  kind: 'text' | 'confirm';
  title: string; message?: string; placeholder?: string; value: string; ok: string; danger?: boolean;
  resolve: (v: string | boolean | null) => void;
}
export const dialog = signal<Dlg | null>(null);

const open = (d: Dlg) => { dialog.peek()?.resolve(d.kind === 'text' ? null : false); dialog.value = d; };

export const askText = (o: { title: string; placeholder?: string; value?: string; ok?: string }) =>
  new Promise<string | null>((resolve) => open({ kind: 'text', title: o.title, placeholder: o.placeholder, value: o.value ?? '', ok: o.ok ?? 'Save', resolve: resolve as Dlg['resolve'] }));

export const askConfirm = (o: { title: string; message?: string; ok?: string; danger?: boolean }) =>
  new Promise<boolean>((resolve) => open({ kind: 'confirm', title: o.title, message: o.message, value: '', ok: o.ok ?? 'OK', danger: o.danger, resolve: resolve as Dlg['resolve'] }));

export const cancelDialog = () => {
  const d = dialog.peek();
  if (!d) return false;
  dialog.value = null;
  d.resolve(d.kind === 'text' ? null : false);
  return true;
};

export function Dialog() {
  const d = dialog.value;
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!d) return;
    setText(d.value);
    setTimeout(() => { input.current?.focus(); input.current?.select(); }, 60);
  }, [d]);
  if (!d) return null;
  const valid = d.kind === 'confirm' || text.trim().length > 0;
  const done = () => {
    if (!valid) return;
    dialog.value = null;
    d.resolve(d.kind === 'text' ? text.trim() : true);
  };
  return (
    <div class="dlg-scrim" onClick={cancelDialog} onKeyDown={(e) => { if (e.key === 'Escape') cancelDialog(); }}>
      <form class="dlg" role="dialog" aria-modal="true" aria-label={d.title} onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); done(); }}>
        <h3>{d.title}</h3>
        {d.message && <p class="muted">{d.message}</p>}
        {d.kind === 'text' && (
          <input ref={input} value={text} maxLength={60} placeholder={d.placeholder} autocomplete="off" enterkeyhint="done"
            onInput={(e) => setText((e.target as HTMLInputElement).value)} />
        )}
        <div class="dlg-actions">
          <button type="button" class="pill ghost" onClick={cancelDialog}>Cancel</button>
          <button type="submit" class={'pill' + (d.danger ? ' dangerfill' : '')} disabled={!valid}>{d.ok}</button>
        </div>
      </form>
    </div>
  );
}
