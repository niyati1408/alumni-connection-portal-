package com.alumora.auth.dto;

import com.alumora.auth.entity.User;

/** Service-to-service only — lets Notification Service resolve a userId to an email address. */
public record InternalUserResponse(Long id, String email, String fullName, boolean emailVerified) {
    public static InternalUserResponse from(User user) {
        return new InternalUserResponse(user.getId(), user.getEmail(), user.getFullName(), user.isEmailVerified());
    }
}
