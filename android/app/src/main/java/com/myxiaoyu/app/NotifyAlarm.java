package com.myxiaoyu.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Local scheduling for reminders that must fire while the WebView is gone.
 *
 * <p>Uses an inexact wake-up ({@code setAndAllowWhileIdle}) on purpose: exact alarms need
 * SCHEDULE_EXACT_ALARM on Android 12+ and a reminder does not need second-level precision.
 */
final class NotifyAlarm {
    static final String ACTION_FIRE = "com.myxiaoyu.app.NOTIFY_FIRE";
    static final String ACTION_BOOT = "android.intent.action.BOOT_COMPLETED";
    static final String EXTRA_KEY = "key";
    private static final String INDEX = "alarm_keys";

    private NotifyAlarm() {
    }

    static void schedule(Context context, JSONObject command) {
        long at = command.optLong("at", 0);
        if (at <= System.currentTimeMillis() + 1000L) {
            new NativeNotify(context).post(command);
            return;
        }
        String id = NativeNotify.safeId(command.optString("id", "xiaoyu"));
        String key = id + ":" + at;
        SharedPreferences prefs = prefs(context);
        prefs.edit().putString("alarm:" + key, command.toString()).apply();
        addToIndex(prefs, key);
        arm(context, key, at);
    }

    static void cancel(Context context, String id) {
        SharedPreferences prefs = prefs(context);
        List<String> keys = keys(prefs);
        for (String key : keys) {
            if (!key.startsWith(id + ":")) continue;
            disarm(context, key);
            prefs.edit().remove("alarm:" + key).apply();
            removeFromIndex(prefs, key);
        }
    }

    static void cancelAll(Context context) {
        SharedPreferences prefs = prefs(context);
        for (String key : keys(prefs)) {
            disarm(context, key);
            prefs.edit().remove("alarm:" + key).apply();
        }
        prefs.edit().remove(INDEX).apply();
    }

    /** Re-arms everything still in the future; drops anything that expired while powered off. */
    static void restore(Context context) {
        SharedPreferences prefs = prefs(context);
        List<String> keys = keys(prefs);
        for (String key : keys) {
            long at = parseAt(key);
            if (at > System.currentTimeMillis() + 1000L) {
                arm(context, key, at);
            } else {
                prefs.edit().remove("alarm:" + key).apply();
                removeFromIndex(prefs, key);
            }
        }
    }

    static JSONObject take(Context context, String key) {
        SharedPreferences prefs = prefs(context);
        String raw = prefs.getString("alarm:" + key, null);
        prefs.edit().remove("alarm:" + key).apply();
        removeFromIndex(prefs, key);
        if (raw == null) return null;
        try {
            return new JSONObject(raw);
        } catch (Exception e) {
            return null;
        }
    }

    private static void arm(Context context, String key, long at) {
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) return;
        Intent intent = new Intent(context, NotifyReceiver.class)
                .setAction(ACTION_FIRE)
                .putExtra(EXTRA_KEY, key);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getBroadcast(context, requestCode(key), intent, flags);
        if (Build.VERSION.SDK_INT >= 23) {
            manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending);
        } else {
            manager.set(AlarmManager.RTC_WAKEUP, at, pending);
        }
    }

    private static void disarm(Context context, String key) {
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) return;
        Intent intent = new Intent(context, NotifyReceiver.class).setAction(ACTION_FIRE);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getBroadcast(context, requestCode(key), intent, flags);
        manager.cancel(pending);
    }

    private static int requestCode(String key) {
        return Math.abs(key.hashCode()) % 100000;
    }

    private static long parseAt(String key) {
        int split = key.lastIndexOf(':');
        if (split < 0) return 0;
        try {
            return Long.parseLong(key.substring(split + 1));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(NativeNotify.PREFS, Context.MODE_PRIVATE);
    }

    private static List<String> keys(SharedPreferences prefs) {
        List<String> keys = new ArrayList<>();
        try {
            JSONArray index = new JSONArray(prefs.getString(INDEX, "[]"));
            for (int i = 0; i < index.length(); i++) keys.add(index.getString(i));
        } catch (Exception ignored) {
        }
        return keys;
    }

    private static void addToIndex(SharedPreferences prefs, String key) {
        List<String> keys = keys(prefs);
        if (keys.contains(key)) return;
        keys.add(key);
        try {
            prefs.edit().putString(INDEX, new JSONArray(keys).toString()).apply();
        } catch (Exception ignored) {
        }
    }

    private static void removeFromIndex(SharedPreferences prefs, String key) {
        List<String> keys = keys(prefs);
        if (!keys.remove(key)) return;
        try {
            prefs.edit().putString(INDEX, new JSONArray(keys).toString()).apply();
        } catch (Exception ignored) {
        }
    }
}
