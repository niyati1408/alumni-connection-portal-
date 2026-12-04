package com.alumora.notification.dto.internal;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RegistrationOtpEmailRequest(
        @NotBlank @Email String email,
        String fullName,
        @NotBlank String otp
) {}
