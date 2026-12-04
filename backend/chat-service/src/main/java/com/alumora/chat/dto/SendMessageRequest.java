package com.alumora.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Sent by the client over STOMP to /app/chat.send. */
public record SendMessageRequest(
        @NotNull Long recipientId,
        @NotBlank @Pattern(regexp = "STUDENT|ALUMNI") String recipientRole,
        @NotBlank @Size(max = 4000) String content
) {
}
