package com.myxiaoyu.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

/** Fires scheduled reminders; also re-arms them after a reboot. */
public class NotifyReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        try {
            String action = intent.getAction();
            if (Intent.ACTION_BOOT_COMPLETED.equals(action)) {
                NotifyAlarm.restore(context);
                return;
            }
            String key = intent.getStringExtra(NotifyAlarm.EXTRA_KEY);
            if (key == null || key.isEmpty()) return;
            JSONObject payload = NotifyAlarm.take(context, key);
            if (payload == null) return;
            new NativeNotify(context).post(payload);
        } catch (Throwable ignored) {
            // A receiver must never take the process down.
        }
    }
}
