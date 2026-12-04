package com.alumora.community.dto;

import com.alumora.community.entity.DiscussionReply;

import java.time.Instant;

public record ReplyResponse(Long id, Long threadId, Long authorId, String authorFullName, String content, Instant createdAt) {
    public static ReplyResponse from(DiscussionReply r) {
        return new ReplyResponse(r.getId(), r.getThreadId(), r.getAuthorId(), r.getAuthorFullName(), r.getContent(), r.getCreatedAt());
    }
}
