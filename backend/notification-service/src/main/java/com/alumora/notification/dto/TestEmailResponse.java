package com.alumora.notification.dto;

import java.time.Instant;

public record TestEmailResponse(
        boolean success,
        String recipient,
        String smtpHost,
        int smtpPort,
        String smtpEmail,
        String message,
        String errorDetails,
        Instant timestamp
) {}
