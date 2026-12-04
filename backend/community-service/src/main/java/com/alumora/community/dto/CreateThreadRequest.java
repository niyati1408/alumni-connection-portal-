package com.alumora.community.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateThreadRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 100) String category
) {
}
