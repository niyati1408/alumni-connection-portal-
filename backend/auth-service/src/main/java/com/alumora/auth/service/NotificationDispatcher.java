package com.alumora.auth.service;

import com.alumora.auth.client.NotificationClient;
import com.alumora.auth.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * Fires notification-service calls off the calling thread (Section 6.5:
 * email sending must never block the user-facing request). Kept as a
 * separate bean — not a method on AuthServiceImpl — because Spring's
 * @Async proxy can't intercept a call a class makes to its own method.
 */
@Component
public class NotificationDispatcher {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatcher.class);

    private final NotificationClient notificationClient;

    public NotificationDispatcher(NotificationClient notificationClient) {
        this.notificationClient = notificationClient;
    }

    @Async
    public void sendVerificationEmail(User user, String token) {
        try {
            notificationClient.sendVerificationEmail(
                    new NotificationClient.VerificationEmailRequest(user.getId(), user.getEmail(), user.getFullName(), token));
        } catch (Exception e) {
            log.warn("Could not dispatch verification email for user {}: {}", user.getId(), e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetEmail(User user, String token) {
        try {
            notificationClient.sendPasswordResetEmail(
                    new NotificationClient.PasswordResetEmailRequest(user.getId(), user.getEmail(), user.getFullName(), token));
        } catch (Exception e) {
            log.warn("Could not dispatch password reset email for user {}: {}", user.getId(), e.getMessage());
        }
    }

    @Async
    public void sendRegistrationOtp(String email, String fullName, String otp) {
        try {
            notificationClient.sendRegistrationOtp(
                    new NotificationClient.RegistrationOtpRequest(email, fullName, otp));
        } catch (Exception e) {
            log.warn("Could not dispatch registration OTP for email {}: {}", email, e.getMessage());
        }
    }
}
