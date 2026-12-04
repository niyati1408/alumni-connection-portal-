package com.alumora.auth.dto;

import com.alumora.auth.entity.Role;
import com.alumora.auth.entity.User;

public record UserSummary(
        Long id,
        String email,
        String fullName,
        Role role,
        boolean emailVerified
) {
    public static UserSummary from(User user) {
        return new UserSummary(user.getId(), user.getEmail(), user.getFullName(), user.getRole(), user.isEmailVerified());
    }
}
