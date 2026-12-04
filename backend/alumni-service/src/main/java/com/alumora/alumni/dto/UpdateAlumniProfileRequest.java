package com.alumora.alumni.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record UpdateAlumniProfileRequest(
        @NotBlank @Size(max = 150) String fullName,
        @Size(max = 150) String company,
        @Size(max = 150) String designation,
        @Size(max = 150) String department,
        @Min(1950) @Max(2100) Integer batchYear,
        @Min(0) @Max(80) Integer experienceYears,
        @Size(max = 2000) String bio,
        String avatarUrl,
        @Size(max = 50) List<@NotBlank @Size(max = 100) String> skills,
        boolean profileCompleted
) {
}
