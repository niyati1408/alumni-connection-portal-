package com.alumora.chat.dto;

import com.alumora.chat.entity.Conversation;

import java.time.Instant;

public record ConversationResponse(
        Long id,
        Long otherUserId,
        String otherUserRole,
        Instant lastMessageAt,
        long unreadCount
) {
    public static ConversationResponse from(Conversation c, Long viewerId, long unreadCount) {
        return new ConversationResponse(c.getId(), c.otherParty(viewerId), c.otherPartyRole(viewerId), c.getLastMessageAt(), unreadCount);
    }
}
