package dk.maidev.juice;

import android.content.Context;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Bridge between the web app (which owns the audio) and Android Auto.
 * JS pushes the library tree + now-playing state in; car commands come back as a "command" event.
 */
@CapacitorPlugin(name = "Auto")
public class AutoPlugin extends Plugin {
    static AutoPlugin live;
    static JSObject pending; // a command that arrived while the app was not running

    @Override public void load() {
        live = this;
        if (pending != null) { JSObject p = pending; pending = null; notifyListeners("command", p, true); }
    }

    @Override protected void handleOnDestroy() { if (live == this) live = null; }

    @PluginMethod
    public void setLibrary(PluginCall call) {
        String json = call.getString("json", "{}");
        getContext().getSharedPreferences("juice", Context.MODE_PRIVATE).edit().putString("autoLibrary", json).apply();
        JuiceBrowserService.libraryChanged();
        call.resolve();
    }

    @PluginMethod
    public void setState(PluginCall call) {
        JuiceBrowserService.update(
            call.getString("title", ""), call.getString("artist", ""), call.getString("album", ""),
            call.getString("cover"), call.getBoolean("playing", false),
            call.getLong("position", 0L), call.getLong("duration", 0L));
        call.resolve();
    }

    /** Called by the browser service when the car asks for something. */
    static void command(Context ctx, String action, String id, long pos) {
        JSObject o = new JSObject();
        o.put("action", action);
        if (id != null) o.put("id", id);
        o.put("pos", pos);
        if (live != null) { live.notifyListeners("command", o, true); return; }
        pending = o; // open the app so the audio can start; it picks this up when it loads
        Intent i = new Intent(ctx, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { ctx.startActivity(i); } catch (Exception ignored) {}
    }
}
