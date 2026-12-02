package com.engaze.date;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

public class CallActionReceiver extends BroadcastReceiver {
    private static final String TAG = "CallActionReceiver";
    public static final String ACTION_DECLINE_CALL = "com.engaze.date.ACTION_DECLINE_CALL";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        Log.d(TAG, "onReceive action=" + action);

        if (ACTION_DECLINE_CALL.equals(action)) {
            // Android CallStyle requires a decline action. This only silences this device.
            // The authenticated in-app Decline action sends the server command.
            CallNotificationState.claimAction(context, intent.getStringExtra("callId"),
                intent.getStringExtra("callActionToken"), true);
        }
    }
}

