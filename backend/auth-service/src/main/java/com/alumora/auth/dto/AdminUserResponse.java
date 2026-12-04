package com.alumora.auth.dto;

import com.alumora.auth.entity.User;

import java.time.Instant;

public record AdminUserResponse(Long id, String email, String fullName, String role, boolean emailVerified, boolean active, Instant createdAt) {
    public static AdminUserResponse from(User user) {
        return new AdminUserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getRole().name(),
                user.isEmailVerified(), user.isActive(), user.getCreatedAt());
    }
}
