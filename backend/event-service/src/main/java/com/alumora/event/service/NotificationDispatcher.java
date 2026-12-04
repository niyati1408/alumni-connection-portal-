package com.alumora.event.service;

import com.alumora.event.client.NotificationClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class NotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcher.class);

    private final NotificationClient notificationClient;

    public NotificationDispatcher(NotificationClient notificationClient) {
        this.notificationClient = notificationClient;
    }

    @Async
    public void notifyEventReminder(Long recipientUserId, Long eventId, String eventTitle, Instant eventDateTime) {
        try {
            notificationClient.notifyEventReminder(new NotificationClient.EventReminderRequest(recipientUserId, eventId, eventTitle, eventDateTime));
        } catch (Exception e) {
            log.warn("Could not dispatch event-reminder notification to user {}: {}", recipientUserId, e.getMessage());
        }
    }
}
