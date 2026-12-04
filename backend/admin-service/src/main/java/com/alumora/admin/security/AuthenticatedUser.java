package com.alumora.admin.security;

public record AuthenticatedUser(Long userId, String role, String fullName) {
}
