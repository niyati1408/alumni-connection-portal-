package com.alumora.notification.dto.internal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ConnectionEventRequest(@NotNull Long recipientUserId, @NotNull Long actorUserId, @NotBlank String actorFullName) {
}
