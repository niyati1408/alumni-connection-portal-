package com.alumora.student.security;

public record AuthenticatedUser(Long userId, String role, String fullName) {
}
