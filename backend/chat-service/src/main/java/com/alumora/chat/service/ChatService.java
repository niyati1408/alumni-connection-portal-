package com.alumora.chat.service;

import com.alumora.chat.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ChatService {

    record SentMessage(MessageResponse message, Long recipientId) {}

    ConversationResponse startConversation(Long userId, String userRole, StartConversationRequest request);
    SentMessage sendMessage(Long senderId, String senderRole, SendMessageRequest request);
    Page<ConversationResponse> listConversations(Long userId, Pageable pageable);
    Page<MessageResponse> listMessages(Long conversationId, Long userId, Pageable pageable);
    void markRead(Long conversationId, Long userId);
}
