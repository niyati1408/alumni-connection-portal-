package com.alumora.admin.dto;

import jakarta.validation.constraints.Size;

public record ModerationReasonRequest(@Size(max = 500) String reason) {
}
