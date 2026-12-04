package com.alumora.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record StartConversationRequest(
        @NotNull Long recipientId,
        @NotBlank @Pattern(regexp = "STUDENT|ALUMNI") String recipientRole
) {
}
