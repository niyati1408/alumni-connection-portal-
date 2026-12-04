package com.alumora.auth.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Internal contract into Notification Service (Phase 11). Auth Service
 * never talks to SMTP directly — it just asks Notification Service to send
 * a templated email, and treats that call as best-effort (see AuthServiceImpl).
 */
@FeignClient(name = "NOTIFICATION-SERVICE", path = "/internal/notifications")
public interface NotificationClient {

    @PostMapping("/email/verify-account")
    void sendVerificationEmail(@RequestBody VerificationEmailRequest request);

    @PostMapping("/email/password-reset")
    void sendPasswordResetEmail(@RequestBody PasswordResetEmailRequest request);

    @PostMapping("/email/registration-otp")
    void sendRegistrationOtp(@RequestBody RegistrationOtpRequest request);

    record VerificationEmailRequest(Long userId, String email, String fullName, String verificationToken) {}

    record PasswordResetEmailRequest(Long userId, String email, String fullName, String resetToken) {}

    record RegistrationOtpRequest(String email, String fullName, String otp) {}
}
