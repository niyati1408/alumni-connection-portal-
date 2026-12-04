package com.alumora.notification.service;

import com.alumora.notification.dto.internal.*;

public interface NotificationEventService {
    void handleVerificationEmail(VerificationEmailRequest request);
    void handlePasswordResetEmail(PasswordResetEmailRequest request);
    void handleRegistrationOtp(RegistrationOtpEmailRequest request);
    void handleConnectionRequest(ConnectionEventRequest request);
    void handleConnectionAccepted(ConnectionEventRequest request);
    void handleNewMessage(NewMessageRequest request);
    void handlePostInteraction(PostInteractionRequest request);
    void handleEventReminder(EventReminderRequest request);
    void handleResumeReviewRequest(ResumeReviewRequest request);
}

