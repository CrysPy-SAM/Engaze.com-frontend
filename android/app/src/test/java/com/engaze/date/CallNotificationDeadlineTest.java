package com.engaze.date;

import org.junit.Test;

import static org.junit.Assert.assertEquals;

public class CallNotificationDeadlineTest {
    @Test
    public void delayedDeliveryHasOnlyTheRemainingBudget() {
        assertEquals(6000, CallNotificationDeadline.remaining(135000, 102000, 129000));
    }

    @Test
    public void expiredAndMalformedNotificationsHaveNoBudget() {
        assertEquals(0, CallNotificationDeadline.remaining(135000, 102000, 135000));
        assertEquals(0, CallNotificationDeadline.remaining(135000, 102000, 136000));
        assertEquals(0, CallNotificationDeadline.expiresAt("bad", 100000));
        assertEquals(0, CallNotificationDeadline.expiresAt(null, 0));
    }

    @Test
    public void aSlowDeviceClockCannotAddTimeToTheSendBudget() {
        assertEquals(15000, CallNotificationDeadline.remaining(135000, 120000, 80000));
        assertEquals(35000, CallNotificationDeadline.remaining(160000, 100000, 80000));
    }

    @Test
    public void legacyPushUsesTheOriginalServerRingWindowFromItsSendTimestamp() {
        assertEquals(135000, CallNotificationDeadline.expiresAt(null, 100000));
    }
}
