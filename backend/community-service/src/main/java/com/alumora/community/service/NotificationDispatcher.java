package com.alumora.community.service;

import com.alumora.community.client.NotificationClient;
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
    public void notifyPostInteraction(Long recipientUserId, Long actorUserId, String actorFullName, String interactionType, Long postId) {
        if (recipientUserId.equals(actorUserId)) {
            return; // don't notify authors about their own like/comment
        }
        try {
            notificationClient.notifyPostInteraction(
                    new NotificationClient.PostInteractionRequest(recipientUserId, actorUserId, actorFullName, interactionType, postId));
        } catch (Exception e) {
            log.warn("Could not dispatch post-interaction notification to user {}: {}", recipientUserId, e.getMessage());
        }
    }
}
