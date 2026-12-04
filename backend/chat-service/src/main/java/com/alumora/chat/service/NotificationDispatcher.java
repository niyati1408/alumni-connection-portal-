package com.alumora.chat.service;

import com.alumora.chat.client.NotificationClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
public class NotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcher.class);

    private final NotificationClient notificationClient;

    public NotificationDispatcher(NotificationClient notificationClient) {
        this.notificationClient = notificationClient;
    }

    @Async
    public void notifyNewMessage(Long recipientUserId, Long senderUserId, String senderFullName, String preview) {
        try {
            notificationClient.notifyNewMessage(new NotificationClient.NewMessageRequest(recipientUserId, senderUserId, senderFullName, preview));
        } catch (Exception e) {
            log.warn("Could not dispatch new-message notification to user {}: {}", recipientUserId, e.getMessage());
        }
    }
}
