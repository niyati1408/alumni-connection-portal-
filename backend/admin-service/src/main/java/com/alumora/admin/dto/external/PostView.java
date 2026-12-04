package com.alumora.admin.dto.external;

import java.time.Instant;

/** Subset of community-service's PostResponse — only what the moderation queue displays. */
public record PostView(Long id, Long authorId, String authorFullName, String content, long likeCount, long commentCount, Instant createdAt) {
}
