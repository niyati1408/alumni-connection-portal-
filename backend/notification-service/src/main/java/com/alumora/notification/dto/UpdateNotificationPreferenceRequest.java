package com.alumora.notification.dto;

public record UpdateNotificationPreferenceRequest(boolean emailConnectionUpdates, boolean emailEventReminders) {
}
