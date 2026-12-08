import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';

/** In-app replacements for the browser's ugly prompt()/confirm() boxes. */
interface Dlg {
  kind: 'text' | 'confirm' | 'form';
  fields?: FormField[]; validate?: (v: Record<string, string>) => string | null;
  title: string; message?: string; placeholder?: string; value: string; ok: string; danger?: boolean;
  resolve: (v: string | boolean | Record<string, string> | null) => void;
}
export interface FormField { key: string; label: string; type?: 'text' | 'password' | 'number' | 'area'; value?: string; placeholder?: string; required?: boolean }
export const dialog = signal<Dlg | null>(null);

const open = (d: Dlg) => { dialog.peek()?.resolve(dialog.peek()!.kind === 'confirm' ? false : null); dialog.value = d; };

export const askText = (o: { title: string; placeholder?: string; value?: string; ok?: string }) =>
  new Promise<string | null>((resolve) => open({ kind: 'text', title: o.title, placeholder: o.placeholder, value: o.value ?? '', ok: o.ok ?? 'Save', resolve: resolve as Dlg['resolve'] }));

export const askConfirm = (o: { title: string; message?: string; ok?: string; danger?: boolean }) =>
  new Promise<boolean>((resolve) => open({ kind: 'confirm', title: o.title, message: o.message, value: '', ok: o.ok ?? 'OK', danger: o.danger, resolve: resolve as Dlg['resolve'] }));

/** A small multi-field form (edit tags, change password). `validate` returns an error text to keep the form open. */
export const askForm = (o: { title: string; message?: string; fields: FormField[]; ok?: string; validate?: (v: Record<string, string>) => string | null }) =>
  new Promise<Record<string, string> | null>((resolve) => open({ kind: 'form', title: o.title, message: o.message, fields: o.fields, validate: o.validate, value: '', ok: o.ok ?? 'Save', resolve: resolve as Dlg['resolve'] }));

export const cancelDialog = () => {
  const d = dialog.peek();
  if (!d) return false;
  dialog.value = null;
  d.resolve(d.kind === 'confirm' ? false : null);
  return true;
};

export function Dialog() {
  const d = dialog.value;
  const [text, setText] = useState('');
  const [vals, setVals] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!d) return;
    setText(d.value);
    setVals(Object.fromEntries((d.fields ?? []).map((f) => [f.key, f.value ?? ''])));
    setErr('');
    setTimeout(() => { input.current?.focus(); input.current?.select(); }, 60);
  }, [d]);
  if (!d) return null;
  const valid = d.kind === 'confirm' || (d.kind === 'form' ? (d.fields ?? []).every((f) => !f.required || (vals[f.key] ?? '').trim()) : text.trim().length > 0);
  const done = () => {
    if (!valid) return;
    if (d.kind === 'form') {
      const e = d.validate?.(vals);
      if (e) return setErr(e);
      dialog.value = null;
      return d.resolve(vals);
    }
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
        {d.kind === 'form' && (
          <div class="dlg-fields">
            {d.fields!.map((f, i) => (
              <label key={f.key}>{f.label}
                {f.type === 'area'
                  ? <textarea rows={6} value={vals[f.key] ?? ''} placeholder={f.placeholder} onInput={(e) => setVals({ ...vals, [f.key]: (e.target as HTMLTextAreaElement).value })} />
                  : <input type={f.type ?? 'text'} inputMode={f.type === 'number' ? 'numeric' : undefined} autoFocus={i === 0} autocomplete={f.type === 'password' ? 'off' : 'off'}
                      value={vals[f.key] ?? ''} placeholder={f.placeholder} onInput={(e) => setVals({ ...vals, [f.key]: (e.target as HTMLInputElement).value })} />}
              </label>
            ))}
            {err && <p class="err">{err}</p>}
          </div>
        )}
        <div class="dlg-actions">
          <button type="button" class="pill ghost" onClick={cancelDialog}>Cancel</button>
          <button type="submit" class={'pill' + (d.danger ? ' dangerfill' : '')} disabled={!valid}>{d.ok}</button>
        </div>
      </form>
    </div>
  );
}
