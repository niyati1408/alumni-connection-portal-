package com.alumora.connection.dto;

import com.alumora.connection.entity.Connection;

import java.time.Instant;

public record ConnectionResponse(
        Long id,
        Long requesterId,
        String requesterRole,
        Long receiverId,
        String receiverRole,
        String status,
        String message,
        Instant createdAt,
        Instant respondedAt
) {
    public static ConnectionResponse from(Connection c) {
        return new ConnectionResponse(
                c.getId(), c.getRequesterId(), c.getRequesterRole(), c.getReceiverId(), c.getReceiverRole(),
                c.getStatus().name(), c.getMessage(), c.getCreatedAt(), c.getRespondedAt()
        );
    }
}
