package com.alumora.chat.service;

import com.alumora.chat.client.ConnectionClient;
import com.alumora.chat.dto.*;
import com.alumora.chat.entity.Conversation;
import com.alumora.chat.entity.Message;
import com.alumora.chat.exception.ConversationNotFoundException;
import com.alumora.chat.exception.NotConnectedException;
import com.alumora.chat.repository.ConversationRepository;
import com.alumora.chat.repository.MessageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class ChatServiceImpl implements ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ConnectionClient connectionClient;

    public ChatServiceImpl(ConversationRepository conversationRepository, MessageRepository messageRepository, ConnectionClient connectionClient) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.connectionClient = connectionClient;
    }

    @Override
    @Transactional
    public ConversationResponse startConversation(Long userId, String userRole, StartConversationRequest request) {
        Conversation conversation = getOrCreateConversation(userId, userRole, request.recipientId(), request.recipientRole());
        long unread = messageRepository.countByConversationIdAndSenderIdNotAndReadAtIsNull(conversation.getId(), userId);
        return ConversationResponse.from(conversation, userId, unread);
    }

    @Override
    @Transactional
    public SentMessage sendMessage(Long senderId, String senderRole, SendMessageRequest request) {
        Conversation conversation = getOrCreateConversation(senderId, senderRole, request.recipientId(), request.recipientRole());

        Message message = new Message();
        message.setConversationId(conversation.getId());
        message.setSenderId(senderId);
        message.setContent(request.content());
        message = messageRepository.save(message);

        conversation.setLastMessageAt(message.getSentAt());
        conversationRepository.save(conversation);

        return new SentMessage(MessageResponse.from(message), request.recipientId());
    }

    @Override
    public Page<ConversationResponse> listConversations(Long userId, Pageable pageable) {
        return conversationRepository.findAllForUser(userId, pageable)
                .map(c -> ConversationResponse.from(c, userId, messageRepository.countByConversationIdAndSenderIdNotAndReadAtIsNull(c.getId(), userId)));
    }

    @Override
    public Page<MessageResponse> listMessages(Long conversationId, Long userId, Pageable pageable) {
        conversationRepository.findByIdForParticipant(conversationId, userId)
                .orElseThrow(() -> new ConversationNotFoundException("Conversation not found"));
        return messageRepository.findByConversationIdOrderBySentAtDesc(conversationId, pageable).map(MessageResponse::from);
    }

    @Override
    @Transactional
    public void markRead(Long conversationId, Long userId) {
        conversationRepository.findByIdForParticipant(conversationId, userId)
                .orElseThrow(() -> new ConversationNotFoundException("Conversation not found"));
        messageRepository.markConversationRead(conversationId, userId, Instant.now());
    }

    private Conversation getOrCreateConversation(Long userId, String userRole, Long otherUserId, String otherRole) {
        if (userId.equals(otherUserId)) {
            throw new NotConnectedException("You can't message yourself");
        }
        if (!connectionClient.areConnected(userId, otherUserId)) {
            throw new NotConnectedException("You can only message users you're connected with");
        }

        Long lo = Math.min(userId, otherUserId);
        Long hi = Math.max(userId, otherUserId);
        String loRole = lo.equals(userId) ? userRole : otherRole;
        String hiRole = hi.equals(userId) ? userRole : otherRole;

        return conversationRepository.findByUserAIdAndUserBId(lo, hi)
                .orElseGet(() -> {
                    Conversation c = new Conversation();
                    c.setUserAId(lo);
                    c.setUserARole(loRole);
                    c.setUserBId(hi);
                    c.setUserBRole(hiRole);
                    return conversationRepository.save(c);
                });
    }
}
