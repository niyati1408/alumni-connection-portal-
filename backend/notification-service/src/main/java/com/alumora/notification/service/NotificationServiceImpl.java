package com.alumora.notification.service;

import com.alumora.notification.dto.*;
import com.alumora.notification.entity.Notification;
import com.alumora.notification.entity.NotificationPreference;
import com.alumora.notification.exception.NotificationNotFoundException;
import com.alumora.notification.repository.NotificationPreferenceRepository;
import com.alumora.notification.repository.NotificationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository, NotificationPreferenceRepository preferenceRepository) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
    }

    @Override
    public Page<NotificationResponse> list(Long userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable).map(NotificationResponse::from);
    }

    @Override
    public UnreadCountResponse getUnreadCount(Long userId) {
        return new UnreadCountResponse(notificationRepository.countByUserIdAndReadFalse(userId));
    }

    @Override
    @Transactional
    public void markRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new NotificationNotFoundException("Notification not found"));
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository.markAllRead(userId);
    }

    @Override
    public NotificationPreferenceResponse getPreferences(Long userId) {
        return NotificationPreferenceResponse.from(findOrCreatePreference(userId));
    }

    @Override
    @Transactional
    public NotificationPreferenceResponse updatePreferences(Long userId, UpdateNotificationPreferenceRequest request) {
        NotificationPreference preference = findOrCreatePreference(userId);
        preference.setEmailConnectionUpdates(request.emailConnectionUpdates());
        preference.setEmailEventReminders(request.emailEventReminders());
        return NotificationPreferenceResponse.from(preferenceRepository.save(preference));
    }

    private NotificationPreference findOrCreatePreference(Long userId) {
        return preferenceRepository.findByUserId(userId).orElseGet(() -> {
            NotificationPreference preference = new NotificationPreference();
            preference.setUserId(userId);
            return preferenceRepository.save(preference);
        });
    }
}
