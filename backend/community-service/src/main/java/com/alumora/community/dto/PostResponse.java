package com.alumora.community.dto;

import com.alumora.community.entity.Post;

import java.time.Instant;

public record PostResponse(
        Long id,
        Long authorId,
        String authorRole,
        String authorFullName,
        String content,
        String imageUrl,
        long likeCount,
        long commentCount,
        boolean likedByMe,
        boolean savedByMe,
        Instant createdAt
) {
    public static PostResponse from(Post p, long likeCount, long commentCount, boolean likedByMe, boolean savedByMe) {
        return new PostResponse(
                p.getId(), p.getAuthorId(), p.getAuthorRole(), p.getAuthorFullName(), p.getContent(), p.getImageUrl(),
                likeCount, commentCount, likedByMe, savedByMe, p.getCreatedAt()
        );
    }
}
