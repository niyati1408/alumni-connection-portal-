package com.alumora.event.security;

public record AuthenticatedUser(Long userId, String role, String fullName) {
}
