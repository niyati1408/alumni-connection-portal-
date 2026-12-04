package com.alumora.notification.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record TestEmailRequest(
        @NotBlank(message = "Recipient email is required")
        @Email(message = "Invalid recipient email address")
        String to,

        String subject,

        String message
) {}
