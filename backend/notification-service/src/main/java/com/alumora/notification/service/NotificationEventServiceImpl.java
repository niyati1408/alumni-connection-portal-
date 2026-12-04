package com.alumora.notification.service;

import com.alumora.notification.client.AuthClient;
import com.alumora.notification.dto.internal.*;
import com.alumora.notification.entity.Notification;
import com.alumora.notification.entity.NotificationPreference;
import com.alumora.notification.entity.NotificationType;
import com.alumora.notification.repository.NotificationPreferenceRepository;
import com.alumora.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.Locale;
import java.util.Map;

@Service
public class NotificationEventServiceImpl implements NotificationEventService {

    private static final Logger log = LoggerFactory.getLogger(NotificationEventServiceImpl.class);
    private static final DateTimeFormatter EVENT_DATE_FORMAT = DateTimeFormatter.ofLocalizedDateTime(FormatStyle.LONG).withLocale(Locale.US);

    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final AuthClient authClient;
    private final EmailService emailService;
    private final String frontendUrl;

    public NotificationEventServiceImpl(NotificationRepository notificationRepository, NotificationPreferenceRepository preferenceRepository,
                                         AuthClient authClient, EmailService emailService, @Value("${alumora.frontend-url}") String frontendUrl) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
        this.authClient = authClient;
        this.emailService = emailService;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void handleVerificationEmail(VerificationEmailRequest request) {
        String verifyUrl = frontendUrl + "/verify-email?token=" + request.verificationToken();
        emailService.send(request.userId(), "welcome-verify", request.email(), "Verify your Alumora email",
                Map.of("fullName", request.fullName(), "verifyUrl", verifyUrl));
    }

    @Override
    public void handlePasswordResetEmail(PasswordResetEmailRequest request) {
        String resetUrl = frontendUrl + "/reset-password?token=" + request.resetToken();
        emailService.send(request.userId(), "password-reset", request.email(), "Reset your Alumora password",
                Map.of("fullName", request.fullName(), "resetUrl", resetUrl));
    }

    @Override
    public void handleRegistrationOtp(RegistrationOtpEmailRequest request) {
        String name = (request.fullName() != null && !request.fullName().isBlank()) ? request.fullName() : "Member";
        log.info("Sending registration OTP email to {}", request.email());
        emailService.send(null, "registration-otp", request.email(), "Your Alumora Registration OTP: " + request.otp(),
                Map.of(
                        "fullName", name,
                        "otp", request.otp()
                ));
    }

    @Override
    @Transactional
    public void handleConnectionRequest(ConnectionEventRequest request) {
        createNotification(request.recipientUserId(), NotificationType.CONNECTION_REQUEST,
                request.actorFullName() + " sent you a connection request", "/connections");

        if (emailAllowed(request.recipientUserId(), NotificationPreference::isEmailConnectionUpdates)) {
            resolveEmail(request.recipientUserId()).ifPresent(user ->
                    emailService.send(request.recipientUserId(), "connection-request", user.email(), "New connection request on Alumora",
                            Map.of("actorFullName", request.actorFullName(), "connectionsUrl", frontendUrl + "/connections")));
        }
    }

    @Override
    @Transactional
    public void handleConnectionAccepted(ConnectionEventRequest request) {
        createNotification(request.recipientUserId(), NotificationType.CONNECTION_ACCEPTED,
                request.actorFullName() + " accepted your connection request", "/connections");

        if (emailAllowed(request.recipientUserId(), NotificationPreference::isEmailConnectionUpdates)) {
            resolveEmail(request.recipientUserId()).ifPresent(user ->
                    emailService.send(request.recipientUserId(), "connection-accepted", user.email(), "You're connected on Alumora",
                            Map.of("actorFullName", request.actorFullName(), "chatUrl", frontendUrl + "/chat")));
        }
    }

    @Override
    @Transactional
    public void handleNewMessage(NewMessageRequest request) {
        String preview = request.preview() != null ? request.preview() : "sent you a message";
        createNotification(request.recipientUserId(), NotificationType.NEW_MESSAGE,
                request.senderFullName() + ": " + preview, "/chat");
        // No email — Section 6's template list doesn't include per-message email (in-app/real-time only).
    }

    @Override
    @Transactional
    public void handlePostInteraction(PostInteractionRequest request) {
        boolean isLike = "LIKE".equalsIgnoreCase(request.interactionType());
        String verb = isLike ? "liked" : "commented on";
        createNotification(request.recipientUserId(), isLike ? NotificationType.POST_LIKE : NotificationType.POST_COMMENT,
                request.actorFullName() + " " + verb + " your post", "/feed");
        // No email — Section 6's template list doesn't include post-interaction email (in-app only).
    }

    @Override
    @Transactional
    public void handleEventReminder(EventReminderRequest request) {
        createNotification(request.recipientUserId(), NotificationType.EVENT_REMINDER,
                "Reminder: " + request.eventTitle() + " is starting soon", "/events/" + request.eventId());

        if (emailAllowed(request.recipientUserId(), NotificationPreference::isEmailEventReminders)) {
            resolveEmail(request.recipientUserId()).ifPresent(user ->
                    emailService.send(request.recipientUserId(), "event-reminder", user.email(), "Reminder: " + request.eventTitle(),
                            Map.of(
                                    "eventTitle", request.eventTitle(),
                                    "eventDateTimeFormatted", EVENT_DATE_FORMAT.format(request.eventDateTime().atZone(ZoneOffset.UTC)),
                                    "eventUrl", frontendUrl + "/events/" + request.eventId()
                            )));
        }
    }

    @Override
    @Transactional
    public void handleResumeReviewRequest(ResumeReviewRequest request) {
        createNotification(request.recipientUserId(), NotificationType.RESUME_REVIEW_REQUEST,
                request.studentFullName() + " requested feedback on their resume", "/connections");

        if (emailAllowed(request.recipientUserId(), NotificationPreference::isEmailConnectionUpdates)) {
            resolveEmail(request.recipientUserId()).ifPresent(user ->
                    emailService.send(request.recipientUserId(), "resume-review-request", user.email(), "Resume review request on Alumora",
                            Map.of(
                                    "studentFullName", request.studentFullName(),
                                    "message", request.message() != null ? request.message() : "",
                                    "profileUrl", frontendUrl + "/connections"
                            )));
        }
    }

    private void createNotification(Long userId, NotificationType type, String message, String linkUrl) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(type);
        notification.setMessage(message);
        notification.setLinkUrl(linkUrl);
        notificationRepository.save(notification);
    }

    private boolean emailAllowed(Long userId, java.util.function.Predicate<NotificationPreference> check) {
        return preferenceRepository.findByUserId(userId).map(check::test).orElse(true); // default to opted-in
    }

    private java.util.Optional<AuthClient.InternalUserResponse> resolveEmail(Long userId) {
        try {
            return java.util.Optional.of(authClient.getUser(userId));
        } catch (Exception e) {
            log.warn("Could not resolve email for user {} — Auth Service may be unavailable: {}", userId, e.getMessage());
            return java.util.Optional.empty();
        }
    }
}
