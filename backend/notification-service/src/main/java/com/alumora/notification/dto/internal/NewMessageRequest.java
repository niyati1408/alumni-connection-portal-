package com.alumora.notification.dto.internal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record NewMessageRequest(@NotNull Long recipientUserId, @NotNull Long senderUserId, @NotBlank String senderFullName, String preview) {
}
