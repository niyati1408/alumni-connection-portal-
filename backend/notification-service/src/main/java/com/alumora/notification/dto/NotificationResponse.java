package com.alumora.notification.dto;

import com.alumora.notification.entity.Notification;

import java.time.Instant;

public record NotificationResponse(Long id, String type, String message, String linkUrl, boolean read, Instant createdAt) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(n.getId(), n.getType().name(), n.getMessage(), n.getLinkUrl(), n.isRead(), n.getCreatedAt());
    }
}
