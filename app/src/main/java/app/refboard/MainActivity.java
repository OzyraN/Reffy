package app.refboard;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.OutputStream;

public class MainActivity extends Activity {
    // La app se dibuja detrás de la barra de estado y la de navegación
    private static final int FULL_SCREEN =
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;

    private FrameLayout root;
    private String insetsScript = "";


    private ValueCallback<Uri[]> pending;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        WebView w = new WebView(this);
        w.getSettings().setJavaScriptEnabled(true);
        w.getSettings().setDomStorageEnabled(true);
        w.addJavascriptInterface(this, "Android");
        w.setWebChromeClient(
            new WebChromeClient() {
                @Override
                public boolean onShowFileChooser(
                    WebView v,
                    ValueCallback<Uri[]> cb,
                    FileChooserParams p
                ) {
                    if (pending != null) pending.onReceiveValue(null);
                    pending = cb;
                    Intent i = p.createIntent().putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(i, 1);
                    return true;
                }
            }
        );
        root = new FrameLayout(this);
        root.addView(w);
        setContentView(root);
        useFullScreen(w);
        w.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent d) {
        if (pending == null) return;
        Uri[] out = null;
        if (res == RESULT_OK && d != null) {
            ClipData c = d.getClipData();
            if (c != null) {
                out = new Uri[c.getItemCount()];
                for (int i = 0; i < out.length; i++) out[i] = c.getItemAt(i).getUri();
            } else if (d.getData() != null) out = new Uri[] { d.getData() };
        }
        pending.onReceiveValue(out);
        pending = null;
    }

    @JavascriptInterface
    public void save(String data, String ok, String fail) {
        String msg = ok;
        try {
            ContentValues v = new ContentValues();
            v.put(
                MediaStore.MediaColumns.DISPLAY_NAME,
                "reffy-" + System.currentTimeMillis() + ".png"
            );
            v.put(MediaStore.MediaColumns.MIME_TYPE, "image/png");
            Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            try (OutputStream o = getContentResolver().openOutputStream(u)) {
                o.write(Base64.decode(data, Base64.DEFAULT));
            }
        } catch (Exception e) {
            msg = fail;
        }
        final String m = msg;
        runOnUiThread(() -> Toast.makeText(this, m, Toast.LENGTH_SHORT).show());
    }

    private void useFullScreen(WebView web) {
        Window window = getWindow();
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        window.setNavigationBarContrastEnforced(false);
        WindowManager.LayoutParams params = window.getAttributes();
        params.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        window.setAttributes(params);
        window.getDecorView().setSystemUiVisibility(FULL_SCREEN);

        web.setWebViewClient(
                new WebViewClient() {
                    @Override
                    public void onPageFinished(WebView view, String url) {
                        view.evaluateJavascript(insetsScript, null);
                    }
                });

        root.setOnApplyWindowInsetsListener(
                (view, insets) -> {
                    int top = insets.getSystemWindowInsetTop();
                    int bottom = insets.getSystemWindowInsetBottom();
                    int left = insets.getSystemWindowInsetLeft();
                    int right = insets.getSystemWindowInsetRight();
                    DisplayCutout cutout = insets.getDisplayCutout();
                    if (cutout != null) {
                        top = Math.max(top, cutout.getSafeInsetTop());
                        left = Math.max(left, cutout.getSafeInsetLeft());
                        right = Math.max(right, cutout.getSafeInsetRight());
                    }
                    // Con el teclado abierto se achica la vista para que no tape el texto
                    boolean keyboard = bottom > insets.getStableInsetBottom();
                    view.setPadding(left, 0, right, keyboard ? bottom : 0);

                    float density = getResources().getDisplayMetrics().density;
                    insetsScript =
                            "document.documentElement.style.setProperty('--sat','"
                                    + top / density
                                    + "px');document.documentElement.style.setProperty('--sab','"
                                    + (keyboard ? 0 : bottom / density)
                                    + "px');";
                    web.evaluateJavascript(insetsScript, null);
                    return insets.consumeSystemWindowInsets();
                });
    }

    // Iconos oscuros sobre fondos claros, y claros sobre fondos oscuros
    @JavascriptInterface
    public void setBars(boolean light, String color) {
        runOnUiThread(
                () -> {
                    int flags = FULL_SCREEN;
                    if (light) {
                        flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                        flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    }
                    getWindow().getDecorView().setSystemUiVisibility(flags);
                    root.setBackgroundColor(Color.parseColor(color));
                });
    }
}
