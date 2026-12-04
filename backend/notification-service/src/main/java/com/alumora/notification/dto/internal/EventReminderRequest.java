package com.alumora.notification.dto.internal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record EventReminderRequest(@NotNull Long recipientUserId, @NotNull Long eventId, @NotBlank String eventTitle, @NotNull Instant eventDateTime) {
}
