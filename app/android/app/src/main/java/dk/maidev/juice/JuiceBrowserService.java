package dk.maidev.juice;

import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.support.v4.media.MediaBrowserCompat;
import android.support.v4.media.MediaDescriptionCompat;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import androidx.media.MediaBrowserServiceCompat;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Lets Android Auto browse the library (Home / Playlists / Albums / Songs) and control playback.
 * The audio itself still plays in the web app; this service only mirrors its state and forwards commands.
 * Media ids: "root", "home", "pls", "albs", "songs", "f:<folderId>" (a playlist/album) and "t:<trackId>|<folderId>" (a song).
 */
public class JuiceBrowserService extends MediaBrowserServiceCompat {
    private static JuiceBrowserService inst;
    private MediaSessionCompat session;

    @Override public void onCreate() {
        super.onCreate();
        inst = this;
        session = new MediaSessionCompat(this, "JuiceAuto");
        session.setFlags(MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS | MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setCallback(new MediaSessionCompat.Callback() {
            @Override public void onPlay() { AutoPlugin.command(ctx(), "play", null, 0); }
            @Override public void onPause() { AutoPlugin.command(ctx(), "pause", null, 0); }
            @Override public void onSkipToNext() { AutoPlugin.command(ctx(), "next", null, 0); }
            @Override public void onSkipToPrevious() { AutoPlugin.command(ctx(), "prev", null, 0); }
            @Override public void onSeekTo(long pos) { AutoPlugin.command(ctx(), "seek", null, pos); }
            @Override public void onPlayFromMediaId(String id, Bundle extras) { AutoPlugin.command(ctx(), "playId", id, 0); }
            @Override public void onPlayFromSearch(String q, Bundle extras) { AutoPlugin.command(ctx(), "search", q, 0); }
        });
        session.setActive(true);
        setSessionToken(session.getSessionToken());
        setState(false, 0);
    }

    private Context ctx() { return getApplicationContext(); }

    @Override public void onDestroy() { if (inst == this) inst = null; session.release(); super.onDestroy(); }

    @Override public BrowserRoot onGetRoot(String pkg, int uid, Bundle hints) { return new BrowserRoot("root", null); }

    @Override public void onLoadChildren(String parent, Result<List<MediaBrowserCompat.MediaItem>> result) {
        List<MediaBrowserCompat.MediaItem> out = new ArrayList<>();
        try {
            JSONObject lib = new JSONObject(getSharedPreferences("juice", MODE_PRIVATE).getString("autoLibrary", "{}"));
            if (parent.equals("root")) {
                out.add(folder("home", "Home"));
                out.add(folder("pls", "Playlists"));
                out.add(folder("albs", "Albums"));
                out.add(folder("songs", "Songs"));
            } else if (parent.equals("home")) {
                addTracks(out, lib.optJSONArray("recent"), "home");
            } else if (parent.equals("songs")) {
                addTracks(out, lib.optJSONArray("songs"), "songs");
            } else if (parent.equals("pls") || parent.equals("albs")) {
                JSONArray a = lib.optJSONArray(parent.equals("pls") ? "playlists" : "albums");
                for (int i = 0; a != null && i < a.length(); i++) {
                    JSONObject f = a.getJSONObject(i);
                    out.add(item("f:" + f.getString("id"), f.getString("name"), f.optString("sub"), f.optString("cover", null), true));
                }
            } else if (parent.startsWith("f:")) {
                String fid = parent.substring(2);
                for (String key : new String[]{"playlists", "albums"}) {
                    JSONArray a = lib.optJSONArray(key);
                    for (int i = 0; a != null && i < a.length(); i++) {
                        JSONObject f = a.getJSONObject(i);
                        if (f.getString("id").equals(fid)) addTracks(out, f.optJSONArray("tracks"), fid);
                    }
                }
            }
        } catch (Exception ignored) {}
        result.sendResult(out);
    }

    private void addTracks(List<MediaBrowserCompat.MediaItem> out, JSONArray a, String folderId) throws Exception {
        for (int i = 0; a != null && i < a.length(); i++) {
            JSONObject t = a.getJSONObject(i);
            out.add(item("t:" + t.getString("id") + "|" + folderId, t.getString("title"), t.optString("artist"), t.optString("cover", null), false));
        }
    }

    private MediaBrowserCompat.MediaItem folder(String id, String title) {
        return item(id, title, null, null, true);
    }

    private MediaBrowserCompat.MediaItem item(String id, String title, String sub, String cover, boolean browsable) {
        MediaDescriptionCompat.Builder b = new MediaDescriptionCompat.Builder().setMediaId(id).setTitle(title);
        if (sub != null && !sub.isEmpty()) b.setSubtitle(sub);
        if (cover != null && !cover.isEmpty() && !cover.equals("null")) b.setIconUri(Uri.parse(cover));
        return new MediaBrowserCompat.MediaItem(b.build(), browsable ? MediaBrowserCompat.MediaItem.FLAG_BROWSABLE : MediaBrowserCompat.MediaItem.FLAG_PLAYABLE);
    }

    // ---- state mirrored from the web app ----
    private boolean playing; private long pos;
    private void setState(boolean p, long position) {
        playing = p; pos = position;
        long actions = PlaybackStateCompat.ACTION_PLAY | PlaybackStateCompat.ACTION_PAUSE | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_SKIP_TO_NEXT | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS | PlaybackStateCompat.ACTION_SEEK_TO
            | PlaybackStateCompat.ACTION_PLAY_FROM_MEDIA_ID | PlaybackStateCompat.ACTION_PLAY_FROM_SEARCH;
        session.setPlaybackState(new PlaybackStateCompat.Builder().setActions(actions)
            .setState(p ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED, position, p ? 1f : 0f).build());
    }

    static void update(String title, String artist, String album, String cover, boolean playing, long pos, long dur) {
        JuiceBrowserService s = inst;
        if (s == null) return;
        MediaMetadataCompat.Builder m = new MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, artist)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, album)
            .putLong(MediaMetadataCompat.METADATA_KEY_DURATION, dur);
        if (cover != null && !cover.isEmpty()) m.putString(MediaMetadataCompat.METADATA_KEY_ALBUM_ART_URI, cover);
        s.session.setMetadata(m.build());
        s.setState(playing, pos);
    }

    static void libraryChanged() {
        JuiceBrowserService s = inst;
        if (s == null) return;
        for (String id : new String[]{"root", "home", "pls", "albs", "songs"}) s.notifyChildrenChanged(id);
    }
}
