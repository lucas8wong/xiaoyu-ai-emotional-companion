package com.myxiaoyu.app;

import android.content.Context;
import androidx.core.app.LocaleManagerCompat;
import androidx.core.os.LocaleListCompat;
import org.json.JSONArray;
import java.util.Locale;

/** Read device preferences rather than app-resource or cached WebView locales. */
final class SystemLanguages {
    static JSONArray read(Context context) {
        JSONArray result = new JSONArray();
        try {
            LocaleListCompat locales = LocaleManagerCompat.getSystemLocales(context);
            for (int i = 0; i < locales.size(); i++) {
                Locale locale = locales.get(i);
                if (locale != null && !locale.getLanguage().isEmpty()) result.put(locale.toLanguageTag());
            }
        } catch (RuntimeException ignored) { /* Older hosts can retain browser-language fallback. */ }
        return result;
    }
}
