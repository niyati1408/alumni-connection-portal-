package com.alumora.notification.dto;

import com.alumora.notification.entity.NotificationPreference;

public record NotificationPreferenceResponse(boolean emailConnectionUpdates, boolean emailEventReminders) {
    public static NotificationPreferenceResponse from(NotificationPreference p) {
        return new NotificationPreferenceResponse(p.isEmailConnectionUpdates(), p.isEmailEventReminders());
    }
}
