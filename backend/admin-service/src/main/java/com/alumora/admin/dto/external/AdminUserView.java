package com.alumora.admin.dto.external;

import java.time.Instant;

/** Mirrors auth-service's AdminUserResponse. */
public record AdminUserView(Long id, String email, String fullName, String role, boolean emailVerified, boolean active, Instant createdAt) {
}
