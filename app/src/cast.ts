import { effect, signal } from '@preact/signals';
import { account, player, session, showToast } from './store';
import type { Remote, RemoteStatus } from './store';
import type { Track } from './types';

/** Chromecast (Android app only): the native plugin finds the devices and loads the songs; the web app keeps the queue. */
export const castState = signal({ available: false, connected: false, name: '' });
export const isAndroidApp = () => (window as any).Capacitor?.getPlatform?.() === 'android';

let Cast: any = null;
let tok: { token: string; expires: number } | null = null;
let last: RemoteStatus = { state: 'idle', finished: false, position: 0, duration: 0 };

async function castToken() {
  if (!tok || tok.expires - Date.now() < 30 * 60e3) tok = await account().castToken();
  return tok.token;
}

const remote: Remote = {
  async load(t: Track, position: number, autoplay: boolean) {
    try {
      const token = await castToken();
      const base = session.value?.serverUrl ?? '';
      await Cast.loadMedia({
        url: `${base}/api/tracks/${t.id}/stream?token=${encodeURIComponent(token)}`,
        contentType: t.mime ?? 'audio/mpeg',
        title: t.title, artist: t.artist, album: t.album,
        cover: t.cover ? `${base}/api/tracks/${t.id}/cover?token=${encodeURIComponent(token)}${t.rev ? `&v=${t.rev}` : ''}` : undefined,
        position, autoplay,
      });
    } catch (e) { showToast((e as Error).message || 'Could not play on the Chromecast'); }
  },
  play() { Cast.play(); },
  pause() { Cast.pause(); },
  seek(s: number) { Cast.seek({ position: s }); },
};

export async function startCast() {
  if (!isAndroidApp() || Cast) return;
  const { registerPlugin } = await import('@capacitor/core');
  Cast = registerPlugin<any>('Cast');
  const apply = (s: { available: boolean; connected: boolean; name: string }) => {
    const was = castState.value.connected;
    castState.value = { available: !!s.available, connected: !!s.connected, name: s.name ?? '' };
    if (s.connected && !was) { last = { ...last, position: player.position.value }; player.attachRemote(remote); }
    else if (!s.connected && was) player.detachRemote(last.position, last.state === 'playing' || last.state === 'buffering');
  };
  Cast.addListener('state', apply);
  Cast.addListener('status', (s: RemoteStatus) => { if (s.state !== 'idle') last = s; player.remoteStatus(s); });
  apply(await Cast.info());
  // the phone's volume slider drives the Chromecast too
  effect(() => { const v = player.volume.value; if (castState.value.connected) Cast.setVolume({ volume: v }); });
}

export const showCastPicker = () => Cast?.showPicker().catch((e: Error) => showToast(e.message));
export const stopCasting = () => Cast?.disconnect();
