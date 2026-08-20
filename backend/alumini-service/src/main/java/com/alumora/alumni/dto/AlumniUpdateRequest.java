package com.alumora.alumni.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AlumniUpdateRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 120) String email,
        @Size(max = 80) String department,
        Integer batch,
        @Size(max = 120) String organization,
        @Size(max = 120) String designation,
        Integer experienceYears,
        @Size(max = 500) String skills,
        @Size(max = 2000) String achievements,
        @Size(max = 3000) String careerJourney,
        @Size(max = 2000) String companyInsights,
        @Size(max = 255) String linkedinUrl,
        Boolean referralAvailable,
        Boolean mentoringAvailable
) {}
