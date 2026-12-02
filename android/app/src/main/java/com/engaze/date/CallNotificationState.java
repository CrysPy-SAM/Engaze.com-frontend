package com.engaze.date;

import android.app.Notification;
import android.app.NotificationManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.text.TextUtils;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Stores the latest ringing deadline and recent dismissals across Android process restarts. */
final class CallNotificationState {
    private static final int NOTIFICATION_ID = 2001;
    private static final int MAX_DISMISSALS = 64;
    private static final String PREFS = "engaze_call_notifications";

    private CallNotificationState() {}

    static boolean validId(String callId) {
        return callId != null && callId.matches("[A-Za-z0-9_-]{1,100}");
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static NotificationManager manager(Context context) {
        return context.getSystemService(NotificationManager.class);
    }

    private static List<String> dismissed(SharedPreferences prefs) {
        String value = prefs.getString("dismissed", "");
        return value.isEmpty() ? new ArrayList<>() : new ArrayList<>(Arrays.asList(value.split(",")));
    }

    static synchronized boolean canPresent(Context context, String callId, long expiresAt) {
        if (!validId(callId)) return false;
        SharedPreferences prefs = prefs(context);
        return expiresAt > prefs.getLong("latestDeadline", 0) && !dismissed(prefs).contains(callId);
    }

    static synchronized void post(Context context, String callId, long expiresAt, String actionToken, Notification notification) {
        if (!canPresent(context, callId, expiresAt)) return;
        NotificationManager manager = manager(context);
        if (manager == null) return;
        SharedPreferences prefs = prefs(context);
        String previous = prefs.getString("postedCallId", "");
        if (!previous.isEmpty()) manager.cancel(previous, NOTIFICATION_ID);
        prefs.edit().putString("latestCallId", callId).putLong("latestDeadline", expiresAt)
            .putString("postedCallId", callId).putString("actionToken", actionToken).apply();
        manager.notify(callId, NOTIFICATION_ID, notification);
    }

    static synchronized boolean claimAction(Context context, String callId, String actionToken, boolean consume) {
        if (!validId(callId)) return false;
        SharedPreferences prefs = prefs(context);
        if (actionToken == null || !actionToken.equals(prefs.getString("actionToken", "")) ||
            !callId.equals(prefs.getString("latestCallId", "")) || dismissed(prefs).contains(callId)) return false;
        return !consume || dismiss(context, callId, 0);
    }

    static synchronized boolean dismiss(Context context, String callId, long expiresAt) {
        if (!validId(callId)) return false;
        SharedPreferences prefs = prefs(context);
        List<String> dismissed = dismissed(prefs);
        boolean first = !dismissed.contains(callId);
        SharedPreferences.Editor edit = prefs.edit();
        if (first) {
            dismissed.add(callId);
            if (dismissed.size() > MAX_DISMISSALS) dismissed.remove(0);
            edit.putString("dismissed", TextUtils.join(",", dismissed));
        }
        NotificationManager manager = manager(context);
        if (manager != null) manager.cancel(callId, NOTIFICATION_ID);
        if (expiresAt > prefs.getLong("latestDeadline", 0)) {
            edit.putLong("latestDeadline", expiresAt).putString("latestCallId", callId);
        }
        edit.apply();
        return first;
    }
}
