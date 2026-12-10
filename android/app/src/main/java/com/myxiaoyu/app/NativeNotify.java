package com.myxiaoyu.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.Person;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.IconCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * System notifications for the WebView shell.
 *
 * <p>The page decides when and what to send (it knows the conversation); this class only delivers.
 * One notification per conversation id, rendered as a {@link NotificationCompat.MessagingStyle} so
 * the system shows it in the conversation space and on the lock screen.
 */
public final class NativeNotify {
    static final String CHANNEL_ID = "xiaoyu_messages";
    static final String GROUP_KEY = "com.myxiaoyu.app.chat";
    static final String PREFS = "xiaoyu_notify";
    private static final int MAX_MESSAGES = 8;
    private static final long MAX_AGE_MS = 6L * 60L * 60L * 1000L;
    private static final int MAX_TEXT = 500;
    private static final int MAX_ICON_BYTES = 3 * 1024 * 1024;

    /** True while the Activity is resumed: the reply is already on screen, so no banner. */
    private static volatile boolean foreground;

    private final Context context;
    private final SharedPreferences prefs;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final java.util.Map<String, Bitmap> iconMemory = new java.util.HashMap<>();
    private String userAgent;
    private AlertDialog permissionDialog;

    static void setForeground(boolean value) {
        foreground = value;
    }

    NativeNotify(Context context) {
        this.context = context.getApplicationContext();
        this.prefs = this.context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ---------------------------------------------------------------- channel / permission

    void ensureChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(CHANNEL_ID) != null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID,
                context.getString(R.string.notify_channel_name), NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription(context.getString(R.string.notify_channel_description));
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        channel.enableVibration(true);
        channel.setShowBadge(true);
        nm.createNotificationChannel(channel);
    }

    /** granted | denied | blocked. denied means Android 13+ has not been asked / was refused. */
    String state() {
        if (Build.VERSION.SDK_INT >= 33
                && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return "denied";
        }
        return NotificationManagerCompat.from(context).areNotificationsEnabled() ? "granted" : "blocked";
    }

    /** Asks for POST_NOTIFICATIONS on Android 13+; below that the system setting decides. */
    void request(Activity activity) {
        if (state().equals("granted")) return;
        if (Build.VERSION.SDK_INT >= 33
                && activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                && (!prefs.getBoolean("permission_asked", false)
                    || activity.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
            prefs.edit().putBoolean("permission_asked", true).apply();
            activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},
                    MainActivity.REQ_NOTIFICATIONS);
            return;
        }
        // 系统不再弹权限或旧安卓已关闭通知时，给出明确的系统设置入口。
        if (activity.isFinishing() || (permissionDialog != null && permissionDialog.isShowing())) return;
        permissionDialog = new AlertDialog.Builder(activity)
                .setTitle(R.string.notify_permission_title)
                .setMessage(R.string.notify_permission_message)
                .setNegativeButton(R.string.notify_permission_later, null)
                .setPositiveButton(R.string.notify_permission_settings, (dialog, which) -> {
                    Intent intent = new Intent(Build.VERSION.SDK_INT >= 26
                            ? Settings.ACTION_APP_NOTIFICATION_SETTINGS : Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                    if (Build.VERSION.SDK_INT >= 26) intent.putExtra(Settings.EXTRA_APP_PACKAGE, activity.getPackageName());
                    else intent.setData(android.net.Uri.parse("package:" + activity.getPackageName()));
                    activity.startActivity(intent);
                }).create();
        permissionDialog.show();
    }

    // ---------------------------------------------------------------- posting

    /** Posts one message. Repeats for the same id append to the same conversation. */
    void post(JSONObject command) {
        post(command, false);
    }

    /** FCM must show promptly; loading an avatar over the network must not delay the alert. */
    void post(JSONObject command, boolean immediate) {
        final String id = safeId(command.optString("id", "xiaoyu"));
        String text = command.optString("text", "").trim();
        if (text.isEmpty()) return;
        if (foreground && !command.optBoolean("force")) return;
        if (text.length() > MAX_TEXT) text = text.substring(0, MAX_TEXT);
        long at = command.optLong("time", System.currentTimeMillis());
        if (at <= 0 || at > System.currentTimeMillis() + 1000L) at = System.currentTimeMillis();

        ensureChannel();
        Conversation conversation = load(id);
        if (command.has("name")) conversation.name = trim(command.optString("name", conversation.name), 60);
        if (command.has("avatar")) conversation.avatar = trim(command.optString("avatar", conversation.avatar), 2048);
        if (command.has("deepLink")) conversation.deepLink = trim(command.optString("deepLink", conversation.deepLink), 2048);
        if (conversation.name.isEmpty()) conversation.name = context.getString(R.string.app_name);
        conversation.add(text, at);
        save(id, conversation);

        if (immediate) {
            show(id, conversation, null, false);
            loadIcon(conversation.avatar, icon -> {
                if (icon != null) show(id, conversation, icon, true);
            });
        } else {
            loadIcon(conversation.avatar, icon -> show(id, conversation, icon, false));
        }
    }

    void cancel(String id) {
        String key = safeId(id);
        NotifyAlarm.cancel(context, key);
        NotificationManagerCompat.from(context).cancel(key, 1);
        prefs.edit().remove("conv:" + key).apply();
    }

    void cancelAll() {
        NotifyAlarm.cancelAll(context);
        for (String key : prefs.getAll().keySet()) {
            if (!key.startsWith("conv:")) continue;
            NotificationManagerCompat.from(context).cancel(key.substring(5), 1);
            prefs.edit().remove(key).apply();
        }
    }

    /** Schedules a later post; the page cannot keep a timer alive once the WebView is gone. */
    void schedule(JSONObject command) {
        NotifyAlarm.schedule(context, command);
    }

    // ---------------------------------------------------------------- rendering

    private void show(String id, Conversation conversation, IconCompat icon, boolean silent) {
        main.post(() -> {
            try {
                String last = conversation.messages.get(conversation.messages.size() - 1);
                long at = conversation.times.get(conversation.times.size() - 1);
                String shortcutId = publishShortcut(id, conversation, icon);

                Person.Builder person = new Person.Builder()
                        .setName(conversation.name)
                        .setKey(shortcutId != null ? shortcutId : id)
                        .setImportant(true);
                if (icon != null) person.setIcon(icon);
                Person speaker = person.build();

                NotificationCompat.MessagingStyle style = new NotificationCompat.MessagingStyle(speaker);
                for (int i = 0; i < conversation.messages.size(); i++) {
                    style.addMessage(new NotificationCompat.MessagingStyle.Message(
                            conversation.messages.get(i), conversation.times.get(i), speaker));
                }

                NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                        .setSmallIcon(R.drawable.ic_notify)
                        .setColor(0xFF1FA46B)
                        .setContentTitle(conversation.name)
                        .setContentText(last)
                        .setStyle(style)
                        .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                        .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                        .setWhen(at)
                        .setShowWhen(true)
                        .setAutoCancel(true)
                        .setGroup(GROUP_KEY)
                        .setGroupAlertBehavior(NotificationCompat.GROUP_ALERT_CHILDREN)
                        .setOnlyAlertOnce(silent)
                        .setSilent(silent)
                        .setContentIntent(openIntent(conversation.deepLink));
                if (shortcutId != null) builder.setShortcutId(shortcutId);

                if (state().equals("granted")) {
                    NotificationManagerCompat.from(context).notify(id, 1, builder.build());
                }
            } catch (Throwable ignored) {
                // A malformed payload must never crash the shell.
            }
        });
    }

    private PendingIntent openIntent(String deepLink) {
        Intent intent = new Intent(context, MainActivity.class)
                .setAction(Intent.ACTION_VIEW)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (deepLink != null && !deepLink.isEmpty()) intent.putExtra(MainActivity.EXTRA_OPEN_PATH, deepLink);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(context, Math.abs(deepLink == null ? 0 : deepLink.hashCode()) % 100000, intent, flags);
    }

    /** Registers the conversation as a system shortcut so Android ranks it as a conversation. */
    private String publishShortcut(String id, Conversation conversation, IconCompat icon) {
        try {
            String shortcutId = "chat-" + id;
            IconCompat shortcutIcon = icon != null ? icon
                    : IconCompat.createWithResource(context, R.mipmap.ic_launcher);
            ShortcutInfoCompat shortcut = new ShortcutInfoCompat.Builder(context, shortcutId)
                    .setShortLabel(conversation.name)
                    .setLongLabel(conversation.name)
                    .setLongLived(true)
                    .setIcon(shortcutIcon)
                    .setIntent(new Intent(context, MainActivity.class)
                            .setAction(Intent.ACTION_VIEW)
                            .putExtra(MainActivity.EXTRA_OPEN_PATH, conversation.deepLink == null ? "" : conversation.deepLink))
                    .build();
            return ShortcutManagerCompat.pushDynamicShortcut(context, shortcut) ? shortcutId : null;
        } catch (Throwable ignored) {
            return null;
        }
    }

    // ---------------------------------------------------------------- avatar

    private interface IconCallback {
        void onIcon(IconCompat icon);
    }

    private void loadIcon(String url, IconCallback callback) {
        if (url == null || url.isEmpty() || !(url.startsWith("https://") || url.startsWith("http://"))) {
            callback.onIcon(null);
            return;
        }
        Bitmap cached = iconMemory.get(url);
        if (cached != null) {
            callback.onIcon(IconCompat.createWithBitmap(cached));
            return;
        }
        io.execute(() -> {
            Bitmap bitmap = readCachedIcon(url);
            if (bitmap == null) bitmap = downloadIcon(url);
            final Bitmap result = bitmap;
            main.post(() -> {
                if (result != null) iconMemory.put(url, result);
                callback.onIcon(result == null ? null : IconCompat.createWithBitmap(result));
            });
        });
    }

    private File iconFile(String url) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(url.getBytes("UTF-8"));
            StringBuilder name = new StringBuilder();
            for (int i = 0; i < 12; i++) name.append(String.format(Locale.US, "%02x", hash[i]));
            File dir = new File(context.getCacheDir(), "notify-avatars");
            if (!dir.exists()) dir.mkdirs();
            return new File(dir, name + ".png");
        } catch (Exception e) {
            return null;
        }
    }

    private Bitmap readCachedIcon(String url) {
        File file = iconFile(url);
        if (file == null || !file.isFile()) return null;
        try {
            return BitmapFactory.decodeFile(file.getAbsolutePath());
        } catch (Throwable ignored) {
            return null;
        }
    }

    private Bitmap downloadIcon(String url) {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(url).openConnection();
            connection.setConnectTimeout(4000);
            connection.setReadTimeout(6000);
            connection.setInstanceFollowRedirects(true);
            connection.setRequestProperty("User-Agent", userAgent());
            if (connection.getResponseCode() != 200) return null;
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            try (InputStream probe = connection.getInputStream()) {
                BitmapFactory.decodeStream(probe, null, bounds);
            }
            if (bounds.outWidth <= 0) return null;
            BitmapFactory.Options options = new BitmapFactory.Options();
            options.inSampleSize = Math.max(1, bounds.outWidth / 192);
            connection.disconnect();
            connection = (HttpURLConnection) new URL(url).openConnection();
            connection.setConnectTimeout(4000);
            connection.setReadTimeout(6000);
            connection.setRequestProperty("User-Agent", userAgent());
            Bitmap raw;
            try (InputStream stream = connection.getInputStream()) {
                raw = BitmapFactory.decodeStream(stream, null, options);
            }
            if (raw == null) return null;
            Bitmap round = round(raw);
            File file = iconFile(url);
            if (file != null) {
                FileOutputStream out = null;
                try {
                    out = new FileOutputStream(file);
                    round.compress(Bitmap.CompressFormat.PNG, 90, out);
                } finally {
                    if (out != null) out.close();
                }
            }
            return round;
        } catch (Throwable ignored) {
            return null;
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private String userAgent() {
        if (userAgent == null) {
            try {
                String version = context.getPackageManager().getPackageInfo(context.getPackageName(), 0).versionName;
                userAgent = "XiaoyuAndroid/" + version;
            } catch (Exception e) {
                userAgent = "XiaoyuAndroid";
            }
        }
        return userAgent;
    }

    private static Bitmap round(Bitmap source) {
        int size = Math.min(source.getWidth(), source.getHeight());
        Bitmap output = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(output);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        RectF target = new RectF(0, 0, size, size);
        canvas.drawARGB(0, 0, 0, 0);
        canvas.drawOval(target, paint);
        paint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN));
        int left = (source.getWidth() - size) / 2;
        int top = (source.getHeight() - size) / 2;
        canvas.drawBitmap(source, new Rect(left, top, left + size, top + size), target, paint);
        if (source != output) source.recycle();
        return output;
    }

    // ---------------------------------------------------------------- conversation store

    private static final class Conversation {
        String name = "";
        String avatar = "";
        String deepLink = "";
        final List<String> messages = new ArrayList<>();
        final List<Long> times = new ArrayList<>();

        void add(String text, long at) {
            messages.add(text);
            times.add(at);
            while (messages.size() > MAX_MESSAGES) {
                messages.remove(0);
                times.remove(0);
            }
            while (!times.isEmpty() && System.currentTimeMillis() - times.get(0) > MAX_AGE_MS) {
                messages.remove(0);
                times.remove(0);
            }
        }
    }

    private Conversation load(String id) {
        Conversation conversation = new Conversation();
        try {
            String raw = prefs.getString("conv:" + id, null);
            if (raw == null) return conversation;
            JSONObject json = new JSONObject(raw);
            conversation.name = json.optString("name", "");
            conversation.avatar = json.optString("avatar", "");
            conversation.deepLink = json.optString("deepLink", "");
            JSONArray messages = json.optJSONArray("messages");
            if (messages != null) {
                for (int i = 0; i < messages.length(); i++) {
                    JSONObject item = messages.optJSONObject(i);
                    if (item == null) continue;
                    conversation.messages.add(item.optString("text", ""));
                    conversation.times.add(item.optLong("at", 0));
                }
            }
        } catch (Throwable ignored) {
        }
        return conversation;
    }

    private void save(String id, Conversation conversation) {
        try {
            JSONObject json = new JSONObject();
            json.put("name", conversation.name);
            json.put("avatar", conversation.avatar);
            json.put("deepLink", conversation.deepLink);
            JSONArray messages = new JSONArray();
            for (int i = 0; i < conversation.messages.size(); i++) {
                messages.put(new JSONObject()
                        .put("text", conversation.messages.get(i))
                        .put("at", conversation.times.get(i)));
            }
            json.put("messages", messages);
            prefs.edit().putString("conv:" + id, json.toString()).apply();
        } catch (Throwable ignored) {
        }
    }

    static String safeId(String value) {
        if (value == null || value.trim().isEmpty()) return "xiaoyu";
        String id = value.trim().replaceAll("[^A-Za-z0-9_-]", "");
        if (id.isEmpty()) return "xiaoyu";
        return id.length() > 64 ? id.substring(0, 64) : id;
    }

    private static String trim(String value, int max) {
        if (value == null) return "";
        String text = value.trim();
        return text.length() > max ? text.substring(0, max) : text;
    }
}
