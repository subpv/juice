package dk.maidev.juice;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(InstallerPlugin.class);
        super.onCreate(savedInstanceState);
        // Android 13+: the "now playing" notification (which keeps music alive) needs this permission
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
    }

    /** Keep the web view (and its audio) running while the app is in the background. */
    private void keepAlive() {
        if (getBridge() == null) return;
        WebView w = getBridge().getWebView();
        if (w != null) { w.onResume(); w.resumeTimers(); }
    }

    @Override public void onPause() { super.onPause(); keepAlive(); }
    @Override public void onStop() { super.onStop(); keepAlive(); }
}
