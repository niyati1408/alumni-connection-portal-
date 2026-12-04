package com.alumora.student.service;

import com.alumora.student.client.NotificationClient;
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
    public void notifyResumeReviewRequest(Long recipientUserId, Long studentUserId, String studentFullName, String message) {
        try {
            notificationClient.notifyResumeReviewRequest(
                    new NotificationClient.ResumeReviewRequest(recipientUserId, studentUserId, studentFullName, message));
        } catch (Exception e) {
            log.warn("Could not dispatch resume-review-request notification to user {}: {}", recipientUserId, e.getMessage());
        }
    }
}
