package com.antiripple.apphub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.DownloadListener;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * App Hub for Android, by skyDev (Anti Ripple).
 * It shows https://antiripple.github.io/hub/ full screen, so the app list is always the newest one.
 * Links to other sites (stores, GitHub, downloads) open in the phone's own browser.
 * No ads, no tracking, no account. Only permission: internet.
 */
public class MainActivity extends Activity {
    static final String HOST = "antiripple.github.io";
    static final String HUB = "https://" + HOST + "/hub/";
    WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);     // the hub's search, menu and languages
        s.setDomStorageEnabled(true);     // remembers the chosen language
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("https".equals(u.getScheme()) && HOST.equals(u.getHost())) return false;
                openOutside(u);
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                // Already installed, so hide "Download App Hub" in the menu.
                v.evaluateJavascript("var a=document.getElementById('openGet');if(a)a.hidden=true;", null);
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                v.loadDataWithBaseURL(HUB, "<meta name=viewport content='width=device-width'>"
                        + "<style>body{background:#0E0F12;color:#fff;font:17px sans-serif;text-align:center;padding-top:35vh}"
                        + "a{display:inline-block;margin-top:16px;padding:12px 24px;border-radius:10px;background:#FFC531;color:#0E0F12;text-decoration:none;font-weight:bold}</style>"
                        + "No internet connection.<br><a href='" + HUB + "'>Try again</a>", "text/html", "utf-8", HUB);
            }
        });

        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String agent, String disposition, String type, long size) {
                openOutside(Uri.parse(url));
            }
        });

        if (state == null || web.restoreState(state) == null) web.loadUrl(HUB);
    }

    void openOutside(Uri u) {
        String scheme = u.getScheme();
        if (!"https".equals(scheme) && !"http".equals(scheme) && !"mailto".equals(scheme)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) {
            // No browser on this phone: nothing to open it with.
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
