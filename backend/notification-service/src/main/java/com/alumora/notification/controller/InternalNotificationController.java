package com.alumora.notification.controller;

import com.alumora.notification.dto.internal.*;
import com.alumora.notification.service.NotificationEventService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Service-to-service only — guarded by InternalApiKeyFilter, never routed
 * through the Gateway. One endpoint per event type the other services can
 * trigger; each maps 1:1 to a Feign client interface defined in the calling
 * service (see docs/architecture.md for the full map).
 */
@RestController
@RequestMapping("/internal/notifications")
public class InternalNotificationController {

    private final NotificationEventService eventService;

    public InternalNotificationController(NotificationEventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping("/email/verify-account")
    public ResponseEntity<Void> verifyAccount(@Valid @RequestBody VerificationEmailRequest request) {
        eventService.handleVerificationEmail(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/email/password-reset")
    public ResponseEntity<Void> passwordReset(@Valid @RequestBody PasswordResetEmailRequest request) {
        eventService.handlePasswordResetEmail(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/email/registration-otp")
    public ResponseEntity<Void> registrationOtp(@Valid @RequestBody RegistrationOtpEmailRequest request) {
        eventService.handleRegistrationOtp(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/connection-request")
    public ResponseEntity<Void> connectionRequest(@Valid @RequestBody ConnectionEventRequest request) {
        eventService.handleConnectionRequest(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/connection-accepted")
    public ResponseEntity<Void> connectionAccepted(@Valid @RequestBody ConnectionEventRequest request) {
        eventService.handleConnectionAccepted(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/new-message")
    public ResponseEntity<Void> newMessage(@Valid @RequestBody NewMessageRequest request) {
        eventService.handleNewMessage(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/post-interaction")
    public ResponseEntity<Void> postInteraction(@Valid @RequestBody PostInteractionRequest request) {
        eventService.handlePostInteraction(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/event-reminder")
    public ResponseEntity<Void> eventReminder(@Valid @RequestBody EventReminderRequest request) {
        eventService.handleEventReminder(request);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/resume-review-request")
    public ResponseEntity<Void> resumeReviewRequest(@Valid @RequestBody ResumeReviewRequest request) {
        eventService.handleResumeReviewRequest(request);
        return ResponseEntity.accepted().build();
    }
}
