package org.bobinagehub.statordesigner;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "StatorPrint")
public class StatorPrintPlugin extends Plugin {

    @PluginMethod
    public void printA4(PluginCall call) {
        String orientation = call.getString("orientation", "portrait");
        String jobName = call.getString("jobName", "Stator_Designer_A4");

        getActivity().runOnUiThread(() -> {
            WebView webView = getBridge().getWebView();
            PrintManager printManager =
                (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);

            if (webView == null || printManager == null) {
                call.reject("Android PrintManager or WebView is unavailable.");
                return;
            }

            PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(jobName);
            PrintAttributes.MediaSize mediaSize = "landscape".equalsIgnoreCase(orientation)
                ? PrintAttributes.MediaSize.ISO_A4.asLandscape()
                : PrintAttributes.MediaSize.ISO_A4;

            PrintAttributes attributes = new PrintAttributes.Builder()
                .setMediaSize(mediaSize)
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .build();

            printManager.print(jobName, adapter, attributes);

            JSObject ret = new JSObject();
            ret.put("started", true);
            call.resolve(ret);
        });
    }
}
