package com.alumora.alumni.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateProfileRequest(@NotNull Long userId, @NotBlank String fullName) {
}
