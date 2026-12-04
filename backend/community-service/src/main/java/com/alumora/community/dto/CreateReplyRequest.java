package com.alumora.community.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateReplyRequest(@NotBlank @Size(max = 3000) String content) {
}
