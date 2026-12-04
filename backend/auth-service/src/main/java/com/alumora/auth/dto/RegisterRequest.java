package com.alumora.auth.dto;

import com.alumora.auth.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Email @Size(max = 255) String email,

        @NotBlank
        @Size(min = 8, max = 100)
        @Pattern(
                regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$",
                message = "Password must contain at least one letter and one number"
        )
        String password,

        @NotBlank @Size(max = 150) String fullName,

        @NotNull Role role,

        @NotBlank
        @Size(min = 6, max = 6, message = "OTP must be exactly 6 digits")
        String otp
) {}
