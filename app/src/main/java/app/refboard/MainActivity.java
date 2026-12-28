package app.refboard;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import java.io.OutputStream;

public class MainActivity extends Activity {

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
        setContentView(w);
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
}
