package com.alumora.community.dto;

import com.alumora.community.entity.Comment;

import java.time.Instant;

public record CommentResponse(Long id, Long postId, Long authorId, String authorFullName, String content, Instant createdAt) {
    public static CommentResponse from(Comment c) {
        return new CommentResponse(c.getId(), c.getPostId(), c.getAuthorId(), c.getAuthorFullName(), c.getContent(), c.getCreatedAt());
    }
}
