package com.alumora.notification.controller;

import com.alumora.notification.dto.TestEmailRequest;
import com.alumora.notification.dto.TestEmailResponse;
import com.alumora.notification.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller to test SMTP connectivity and send test emails.
 * Accessible directly on notification-service (port 8088) or via api-gateway (port 8080).
 */
@RestController
public class EmailTestController {

    private final EmailService emailService;

    public EmailTestController(EmailService emailService) {
        this.emailService = emailService;
    }

    /**
     * Send test email via POST request.
     */
    @PostMapping({"/api/notifications/test-email", "/internal/notifications/email/test"})
    public ResponseEntity<TestEmailResponse> sendTestEmailPost(@Valid @RequestBody TestEmailRequest request) {
        TestEmailResponse response = emailService.testSmtpConnection(
                request.to(),
                request.subject(),
                request.message()
        );

        if (response.success()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(response);
        }
    }

    /**
     * Send test email via GET request for quick browser or curl testing.
     * Example: http://localhost:8088/api/notifications/test-email?to=your_email@gmail.com
     */
    @GetMapping("/api/notifications/test-email")
    public ResponseEntity<TestEmailResponse> sendTestEmailGet(
            @RequestParam("to") String to,
            @RequestParam(value = "subject", required = false) String subject,
            @RequestParam(value = "message", required = false) String message) {

        TestEmailResponse response = emailService.testSmtpConnection(to, subject, message);

        if (response.success()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(response);
        }
    }
}
