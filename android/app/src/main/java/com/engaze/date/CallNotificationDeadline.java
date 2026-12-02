package com.engaze.date;

/** Converts the server deadline into a bounded duration using receipt wall time. */
final class CallNotificationDeadline {
    private static final long LEGACY_RING_MS = 35000;

    private CallNotificationDeadline() {}

    static long parse(String value) {
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException ignored) {
            return 0;
        }
    }

    static long expiresAt(String deadline, long sentAt) {
        return deadline == null && sentAt > 0 && sentAt <= Long.MAX_VALUE - LEGACY_RING_MS
            ? sentAt + LEGACY_RING_MS : parse(deadline);
    }

    static long remaining(long expiresAt, long sentAt, long now) {
        if (sentAt <= 0 || expiresAt <= sentAt || expiresAt <= now) return 0;
        return Math.min(expiresAt - Math.max(now, sentAt), LEGACY_RING_MS);
    }
}
