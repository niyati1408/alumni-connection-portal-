package com.alumora.chat.dto;

import com.alumora.chat.entity.Message;

import java.time.Instant;

public record MessageResponse(
        Long id,
        Long conversationId,
        Long senderId,
        String content,
        Instant sentAt,
        Instant readAt
) {
    public static MessageResponse from(Message m) {
        return new MessageResponse(m.getId(), m.getConversationId(), m.getSenderId(), m.getContent(), m.getSentAt(), m.getReadAt());
    }
}
