package com.alumora.community.security;

public record AuthenticatedUser(Long userId, String role, String fullName) {
}
