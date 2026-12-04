package com.alumora.notification.dto.internal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PasswordResetEmailRequest(@NotNull Long userId, @NotBlank String email, @NotBlank String fullName, @NotBlank String resetToken) {
}
