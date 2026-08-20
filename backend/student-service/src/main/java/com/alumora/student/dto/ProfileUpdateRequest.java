package com.alumora.student.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 120) String email,
        @Size(max = 80) String department,
        Integer batch,
        @Size(max = 500) String skills,
        @Size(max = 1000) String bio,
        @Size(max = 500) String careerInterests
) {}
