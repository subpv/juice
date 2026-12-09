package dk.maidev.juice;

import android.net.Uri;
import android.view.KeyEvent;
import androidx.fragment.app.FragmentActivity;
import androidx.mediarouter.app.MediaRouteChooserDialogFragment;
import androidx.mediarouter.app.MediaRouteControllerDialogFragment;
import androidx.mediarouter.app.MediaRouteDialogFactory;
import androidx.mediarouter.media.MediaRouteSelector;
import androidx.mediarouter.media.MediaRouter;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.cast.MediaInfo;
import com.google.android.gms.cast.MediaLoadRequestData;
import com.google.android.gms.cast.MediaMetadata;
import com.google.android.gms.cast.MediaSeekOptions;
import com.google.android.gms.cast.MediaStatus;
import com.google.android.gms.cast.framework.CastContext;
import com.google.android.gms.cast.framework.CastSession;
import com.google.android.gms.cast.framework.SessionManagerListener;
import com.google.android.gms.cast.framework.media.RemoteMediaClient;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.common.images.WebImage;

/**
 * Chromecast bridge. The web app owns the queue; this plugin shows the device picker, loads one song at a time on the
 * Chromecast and reports its state back ("state" = connected/device name, "status" = playing/paused/position).
 */
@CapacitorPlugin(name = "Cast")
public class CastPlugin extends Plugin {
    static CastPlugin live;
    private CastContext ctx;
    private boolean ok = false, tried = false;
    private RemoteMediaClient attached;

    private final RemoteMediaClient.Callback callback = new RemoteMediaClient.Callback() {
        @Override public void onStatusUpdated() { sendStatus(); }
        @Override public void onMetadataUpdated() { sendStatus(); }
    };
    private final RemoteMediaClient.ProgressListener progress = (pos, dur) -> sendStatus();

    private final SessionManagerListener<CastSession> sessions = new SessionManagerListener<CastSession>() {
        @Override public void onSessionStarted(CastSession s, String id) { attach(s); }
        @Override public void onSessionResumed(CastSession s, boolean wasSuspended) { attach(s); }
        @Override public void onSessionEnded(CastSession s, int error) { detach(); }
        @Override public void onSessionStarting(CastSession s) {}
        @Override public void onSessionStartFailed(CastSession s, int error) { detach(); }
        @Override public void onSessionEnding(CastSession s) {}
        @Override public void onSessionResuming(CastSession s, String id) {}
        @Override public void onSessionResumeFailed(CastSession s, int error) { detach(); }
        @Override public void onSessionSuspended(CastSession s, int reason) {}
    };

    @Override public void load() { live = this; } // nothing heavy at start-up: the Cast SDK is only woken up when you open the Chromecast list

    /** Wakes the Cast SDK (once). Must run on the UI thread; never throws. */
    private void ensure() {
        if (ok || tried) return;
        tried = true;
        try {
            if (GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(getContext()) != ConnectionResult.SUCCESS) return;
            ctx = CastContext.getSharedInstance(getContext());
            ctx.getSessionManager().addSessionManagerListener(sessions, CastSession.class);
            ok = true;
            CastSession s = ctx.getSessionManager().getCurrentCastSession();
            if (s != null && s.isConnected()) attach(s);
        } catch (Throwable e) { ok = false; }
    }

    private boolean playServices() {
        try { return GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(getContext()) == ConnectionResult.SUCCESS; } catch (Throwable e) { return false; }
    }

    @Override protected void handleOnDestroy() {
        if (live == this) live = null;
        try { if (ctx != null) ctx.getSessionManager().removeSessionManagerListener(sessions, CastSession.class); } catch (Throwable ignored) {}
    }

    private CastSession session() {
        return ok && ctx != null ? ctx.getSessionManager().getCurrentCastSession() : null;
    }

    private RemoteMediaClient client() {
        CastSession s = session();
        return s != null && s.isConnected() ? s.getRemoteMediaClient() : null;
    }

    private JSObject stateObj() {
        JSObject o = new JSObject();
        CastSession s = session();
        boolean on = s != null && s.isConnected();
        o.put("available", ok || playServices());
        o.put("connected", on);
        o.put("name", on && s.getCastDevice() != null ? s.getCastDevice().getFriendlyName() : "");
        return o;
    }

    private void attach(CastSession s) {
        detachClient();
        RemoteMediaClient c = s.getRemoteMediaClient();
        if (c != null) { attached = c; c.registerCallback(callback); c.addProgressListener(progress, 1000); }
        notifyListeners("state", stateObj(), true);
    }

    private void detachClient() {
        if (attached != null) { try { attached.unregisterCallback(callback); attached.removeProgressListener(progress); } catch (Throwable ignored) {} attached = null; }
    }

    private void detach() {
        detachClient();
        JSObject o = stateObj();
        o.put("connected", false);
        o.put("name", "");
        notifyListeners("state", o, true);
    }

    private void sendStatus() {
        RemoteMediaClient c = client();
        if (c == null) return;
        JSObject o = new JSObject();
        int st = c.getPlayerState();
        o.put("state", st == MediaStatus.PLAYER_STATE_PLAYING ? "playing" : st == MediaStatus.PLAYER_STATE_PAUSED ? "paused"
            : st == MediaStatus.PLAYER_STATE_BUFFERING || st == MediaStatus.PLAYER_STATE_LOADING ? "buffering" : "idle");
        o.put("finished", st == MediaStatus.PLAYER_STATE_IDLE && c.getIdleReason() == MediaStatus.IDLE_REASON_FINISHED);
        o.put("position", c.getApproximateStreamPosition() / 1000.0);
        o.put("duration", Math.max(0, c.getStreamDuration()) / 1000.0);
        notifyListeners("status", o, true);
    }

    @PluginMethod
    public void info(PluginCall call) { call.resolve(stateObj()); }

    /** Device picker (or the "connected to … / disconnect" dialog while casting). */
    @PluginMethod
    public void showPicker(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                ensure();
                if (!ok) { call.reject("Chromecast is not available on this phone"); return; }
                FragmentActivity fa = (FragmentActivity) getActivity();
                MediaRouteSelector sel = ctx.getMergedSelector();
                MediaRouter router = MediaRouter.getInstance(getContext());
                MediaRouter.RouteInfo cur = router.getSelectedRoute();
                MediaRouteDialogFactory f = MediaRouteDialogFactory.getDefault();
                if (!cur.isDefaultOrBluetooth() && cur.matchesSelector(sel)) {
                    MediaRouteControllerDialogFragment d = f.onCreateControllerDialogFragment();
                    d.show(fa.getSupportFragmentManager(), "juice-cast-controller");
                } else {
                    MediaRouteChooserDialogFragment d = f.onCreateChooserDialogFragment();
                    d.setRouteSelector(sel);
                    d.show(fa.getSupportFragmentManager(), "juice-cast-chooser");
                }
                call.resolve();
            } catch (Throwable e) { call.reject("Could not open the Chromecast list"); }
        });
    }

    @PluginMethod
    public void loadMedia(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            RemoteMediaClient c = client();
            if (c == null) { call.reject("Not connected to a Chromecast"); return; }
            MediaMetadata md = new MediaMetadata(MediaMetadata.MEDIA_TYPE_MUSIC_TRACK);
            md.putString(MediaMetadata.KEY_TITLE, call.getString("title", ""));
            md.putString(MediaMetadata.KEY_ARTIST, call.getString("artist", ""));
            md.putString(MediaMetadata.KEY_ALBUM_TITLE, call.getString("album", ""));
            String cover = call.getString("cover");
            if (cover != null && !cover.isEmpty()) md.addImage(new WebImage(Uri.parse(cover)));
            MediaInfo info = new MediaInfo.Builder(call.getString("url", ""))
                .setStreamType(MediaInfo.STREAM_TYPE_BUFFERED)
                .setContentType(call.getString("contentType", "audio/mpeg"))
                .setMetadata(md)
                .build();
            double pos = call.getDouble("position", 0.0);
            c.load(new MediaLoadRequestData.Builder()
                .setMediaInfo(info)
                .setAutoplay(call.getBoolean("autoplay", true))
                .setCurrentTime((long) (pos * 1000))
                .build());
            call.resolve();
        });
    }

    @PluginMethod
    public void play(PluginCall call) { getActivity().runOnUiThread(() -> { RemoteMediaClient c = client(); if (c != null) c.play(); call.resolve(); }); }

    @PluginMethod
    public void pause(PluginCall call) { getActivity().runOnUiThread(() -> { RemoteMediaClient c = client(); if (c != null) c.pause(); call.resolve(); }); }

    @PluginMethod
    public void seek(PluginCall call) {
        double pos = call.getDouble("position", 0.0);
        getActivity().runOnUiThread(() -> {
            RemoteMediaClient c = client();
            if (c != null) c.seek(new MediaSeekOptions.Builder().setPosition((long) (pos * 1000)).build());
            call.resolve();
        });
    }

    @PluginMethod
    public void setVolume(PluginCall call) {
        double v = Math.max(0, Math.min(1, call.getDouble("volume", 1.0)));
        getActivity().runOnUiThread(() -> {
            CastSession s = session();
            try { if (s != null && s.isConnected()) s.setVolume(v); } catch (Throwable ignored) {}
            call.resolve();
        });
    }

    /** Stop casting and let the phone play again. */
    @PluginMethod
    public void disconnect(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (ctx != null) ctx.getSessionManager().endCurrentSession(true);
            call.resolve();
        });
    }

    /** The phone's volume keys control the Chromecast while it is connected. */
    static boolean volumeKey(KeyEvent e) {
        CastPlugin p = live;
        if (p == null || p.client() == null) return false;
        int k = e.getKeyCode();
        if (k != KeyEvent.KEYCODE_VOLUME_UP && k != KeyEvent.KEYCODE_VOLUME_DOWN) return false;
        if (e.getAction() == KeyEvent.ACTION_DOWN) {
            CastSession s = p.session();
            try { s.setVolume(Math.max(0, Math.min(1, s.getVolume() + (k == KeyEvent.KEYCODE_VOLUME_UP ? 0.05 : -0.05)))); } catch (Throwable ignored) {}
        }
        return true;
    }
}
