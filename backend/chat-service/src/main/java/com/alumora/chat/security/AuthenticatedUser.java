package com.alumora.chat.security;

public record AuthenticatedUser(Long userId, String role, String fullName) {
}
