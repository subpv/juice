import { signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { session, player, showToast, view } from './store';

export const feedbackOpen = signal(false);
declare const __APP_VERSION__: string;
const KINDS = [['bug', '🐞 Bug'], ['idea', '💡 Idea'], ['other', '💬 Other']] as const;

export const platform = () => {
  const cap = (window as any).Capacitor?.getPlatform?.() as string | undefined;
  if (cap && cap !== 'web') return cap;
  return (window as any).__TAURI_INTERNALS__ || /tauri/i.test(navigator.userAgent) || localStorage.getItem('juice.shell') === 'desktop' ? 'desktop' : 'web';
};

export function FeedbackSheet() {
  const [kind, setKind] = useState<string>('idea');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  if (!feedbackOpen.value) return null;
  const s = session.value!;
  const close = () => (feedbackOpen.value = false);

  const send = async () => {
    setBusy(true);
    try {
      const v = view.value;
      const t = player.current.value;
      const res = await fetch(`${s.serverUrl}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` },
        body: JSON.stringify({
          kind, text,
          screen: v.name === 'collection' ? `${v.kind}:${v.key}` : v.name,
          version: __APP_VERSION__, platform: platform(),
          nowPlaying: t ? `${t.artist} – ${t.title}` : '',
          device: navigator.userAgent.slice(0, 120),
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Error ${res.status}`);
      showToast('Thanks! Feedback sent');
      setText('');
      close();
    } catch (e) {
      showToast((e as Error).message === 'Failed to fetch' ? 'Cannot reach server' : (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div class="scrim" onClick={close}>
      <div class="sheet feedback" onClick={(e) => e.stopPropagation()}>
        <h3>Send feedback</h3>
        <div class="chips">
          {KINDS.map(([k, label]) => <button class={'chip' + (kind === k ? ' on' : '')} onClick={() => setKind(k)}>{label}</button>)}
        </div>
        <textarea rows={5} autofocus placeholder={kind === 'bug' ? 'What went wrong? What did you expect?' : 'What would make Juice better?'}
          value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
        <p class="muted small">Your current screen, app version and the song playing are attached automatically.</p>
        <div class="row">
          <button class="pill" disabled={busy || text.trim().length < 3} onClick={send}>{busy ? 'Sending…' : 'Send'}</button>
          <button class="pill ghost" onClick={close}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
