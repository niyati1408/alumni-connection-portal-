package com.alumora.notification.security;

public record AuthenticatedUser(Long userId, String role, String fullName) {
}
