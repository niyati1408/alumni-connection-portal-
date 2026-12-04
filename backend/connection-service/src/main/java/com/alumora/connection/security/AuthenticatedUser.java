package com.alumora.connection.security;

/** Carried as Authentication.details so controllers don't have to re-parse JWT claims or authority strings. */
public record AuthenticatedUser(Long userId, String role, String fullName) {
}
