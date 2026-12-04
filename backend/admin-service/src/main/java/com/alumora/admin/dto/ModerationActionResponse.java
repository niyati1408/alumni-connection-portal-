package com.alumora.admin.dto;

import com.alumora.admin.entity.ModerationAction;

import java.time.Instant;

public record ModerationActionResponse(
        Long id, Long moderatorId, String moderatorFullName, String targetType, String targetId, String action, String reason, Instant createdAt
) {
    public static ModerationActionResponse from(ModerationAction m) {
        return new ModerationActionResponse(m.getId(), m.getModeratorId(), m.getModeratorFullName(), m.getTargetType(),
                m.getTargetId(), m.getAction(), m.getReason(), m.getCreatedAt());
    }
}
