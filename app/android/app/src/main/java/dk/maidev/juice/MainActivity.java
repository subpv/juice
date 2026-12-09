package dk.maidev.juice;

import android.Manifest;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.KeyEvent;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(InstallerPlugin.class);
        registerPlugin(AutoPlugin.class);
        registerPlugin(CastPlugin.class);
        super.onCreate(savedInstanceState);
        // dark status + navigation bars that match the app, with light icons
        getWindow().setStatusBarColor(0xFF0E0E11);
        getWindow().setNavigationBarColor(0xFF121216);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setAppearanceLightStatusBars(false);
        c.setAppearanceLightNavigationBars(false);
        askPermissions();
    }

    /** First launch: two one-tap Android dialogs so music keeps playing in the background. */
    private void askPermissions() {
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        } else {
            askBattery();
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        if (code == 1) askBattery();
    }

    private void askBattery() {
        SharedPreferences prefs = getSharedPreferences("juice", MODE_PRIVATE);
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (prefs.getBoolean("batteryAsked", false) || pm.isIgnoringBatteryOptimizations(getPackageName())) return;
        prefs.edit().putBoolean("batteryAsked", true).apply();
        Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()));
        try { startActivity(i); } catch (Exception ignored) {}
    }

    /** Keep the web view (and its audio) running while the app is in the background. */
    private void keepAlive() {
        if (getBridge() == null) return;
        WebView w = getBridge().getWebView();
        if (w != null) { w.onResume(); w.resumeTimers(); }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        try { if (CastPlugin.volumeKey(e)) return true; } catch (Throwable ignored) {}
        return super.dispatchKeyEvent(e);
    }

    @Override public void onPause() { super.onPause(); keepAlive(); }
    @Override public void onStop() { super.onStop(); keepAlive(); }
}
