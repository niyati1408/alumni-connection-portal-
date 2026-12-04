package com.alumora.notification.service;

import com.alumora.notification.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {
    Page<NotificationResponse> list(Long userId, Pageable pageable);
    UnreadCountResponse getUnreadCount(Long userId);
    void markRead(Long notificationId, Long userId);
    void markAllRead(Long userId);
    NotificationPreferenceResponse getPreferences(Long userId);
    NotificationPreferenceResponse updatePreferences(Long userId, UpdateNotificationPreferenceRequest request);
}
