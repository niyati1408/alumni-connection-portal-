package com.alumora.connection.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SendConnectionRequest(
        @NotNull Long receiverId,
        @NotBlank @Pattern(regexp = "STUDENT|ALUMNI") String receiverRole,
        @Size(max = 500) String message
) {
}
