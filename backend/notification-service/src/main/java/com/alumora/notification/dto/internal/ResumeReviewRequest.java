package com.alumora.notification.dto.internal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ResumeReviewRequest(@NotNull Long recipientUserId, @NotNull Long studentUserId, @NotBlank String studentFullName, String message) {
}
