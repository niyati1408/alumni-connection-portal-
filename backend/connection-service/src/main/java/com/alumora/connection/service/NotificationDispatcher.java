package com.alumora.connection.service;

import com.alumora.connection.client.NotificationClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * Best-effort, off the calling thread — Notification Service may not be up
 * yet (it's built in Phase 11) and a notification failure must never break
 * the connection action itself. Kept as its own bean, not a method on
 * ConnectionServiceImpl, because @Async can't intercept a class calling its
 * own method (see auth-service's NotificationDispatcher for the same note).
 */
@Component
public class NotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcher.class);

    private final NotificationClient notificationClient;

    public NotificationDispatcher(NotificationClient notificationClient) {
        this.notificationClient = notificationClient;
    }

    @Async
    public void notifyConnectionRequest(Long recipientUserId, Long actorUserId, String actorFullName) {
        try {
            notificationClient.notifyConnectionRequest(new NotificationClient.ConnectionEventRequest(recipientUserId, actorUserId, actorFullName));
        } catch (Exception e) {
            log.warn("Could not dispatch connection-request notification to user {}: {}", recipientUserId, e.getMessage());
        }
    }

    @Async
    public void notifyConnectionAccepted(Long recipientUserId, Long actorUserId, String actorFullName) {
        try {
            notificationClient.notifyConnectionAccepted(new NotificationClient.ConnectionEventRequest(recipientUserId, actorUserId, actorFullName));
        } catch (Exception e) {
            log.warn("Could not dispatch connection-accepted notification to user {}: {}", recipientUserId, e.getMessage());
        }
    }
}
