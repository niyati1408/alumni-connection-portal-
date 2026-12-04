package com.alumora.student.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Size;

import java.util.List;

public record UpdateStudentProfileRequest(
        @NotBlank @Size(max = 150) String fullName,
        @Size(max = 150) String department,
        @Min(1950) @Max(2100) Integer batchYear,
        @Size(max = 2000) String bio,
        String avatarUrl,
        @Size(max = 50) List<@NotBlank @Size(max = 100) String> skills,
        boolean profileCompleted
) {
}
