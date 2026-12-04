package com.alumora.community.dto;

import com.alumora.community.entity.DiscussionThread;

import java.time.Instant;

public record ThreadResponse(
        Long id, String title, String category, Long createdById, String createdByFullName, long replyCount, Instant createdAt
) {
    public static ThreadResponse from(DiscussionThread t, long replyCount) {
        return new ThreadResponse(t.getId(), t.getTitle(), t.getCategory(), t.getCreatedById(), t.getCreatedByFullName(), replyCount, t.getCreatedAt());
    }
}
