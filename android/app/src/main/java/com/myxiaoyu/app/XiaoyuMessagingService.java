package com.myxiaoyu.app;

import android.content.Context;
import android.content.SharedPreferences;
import androidx.annotation.NonNull;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;
import org.json.JSONObject;

/** Receives data-only FCM messages, reusing the existing conversation notification renderer. */
public final class XiaoyuMessagingService extends FirebaseMessagingService {
    static final String PREFS = "xiaoyu_remote_push";
    static final String TOKEN = "token";
    static final String OWNER = "owner";

    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    @Override
    public void onNewToken(@NonNull String token) {
        prefs(this).edit().putString(TOKEN, token).apply();
        MainActivity.pushTokenChanged(token);
    }

    @Override
    public void onMessageReceived(@NonNull RemoteMessage message) {
        Map<String, String> data = message.getData();
        String owner = prefs(this).getString(OWNER, "");
        if (owner.isEmpty() || !owner.equals(data.get("owner"))) return;
        String text = data.get("text");
        if (text == null || text.trim().isEmpty()) return;
        try {
            JSONObject payload = new JSONObject();
            payload.put("id", data.get("id"));
            payload.put("name", data.get("name"));
            payload.put("text", text);
            payload.put("avatar", data.get("avatar"));
            payload.put("deepLink", data.get("deepLink"));
            // A server push must be visible even if the shell is currently in front;
            // the user may be reading a different conversation.
            payload.put("force", true);
            new NativeNotify(this).post(payload, true);
        } catch (Exception ignored) { /* A malformed push must not crash the app. */ }
    }
}
