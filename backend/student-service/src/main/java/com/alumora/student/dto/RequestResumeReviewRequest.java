package com.alumora.student.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestResumeReviewRequest(@NotNull Long alumniUserId, @Size(max = 500) String message) {
}
