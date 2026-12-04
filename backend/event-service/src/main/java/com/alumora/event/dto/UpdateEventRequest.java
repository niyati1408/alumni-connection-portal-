package com.alumora.event.dto;

import jakarta.validation.constraints.*;

import java.time.Instant;

public record UpdateEventRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 5000) String description,
        @NotNull Instant dateTime,
        @Size(max = 300) String location,
        boolean online,
        @Min(1) Integer capacity
) {
}
