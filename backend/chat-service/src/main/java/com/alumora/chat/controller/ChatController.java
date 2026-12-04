package com.alumora.chat.controller;

import com.alumora.chat.dto.ConversationResponse;
import com.alumora.chat.dto.MessageResponse;
import com.alumora.chat.dto.StartConversationRequest;
import com.alumora.chat.security.AuthenticatedUser;
import com.alumora.chat.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/conversations")
    public ResponseEntity<ConversationResponse> startConversation(Authentication auth, @Valid @RequestBody StartConversationRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(chatService.startConversation(me.userId(), me.role(), request));
    }

    @GetMapping("/conversations")
    public ResponseEntity<Page<ConversationResponse>> listConversations(Authentication auth, @PageableDefault(size = 20) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(chatService.listConversations(me.userId(), pageable));
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<Page<MessageResponse>> listMessages(
            Authentication auth, @PathVariable Long id, @PageableDefault(size = 30) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(chatService.listMessages(id, me.userId(), pageable));
    }

    @PatchMapping("/conversations/{id}/read")
    public ResponseEntity<Void> markRead(Authentication auth, @PathVariable Long id) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        chatService.markRead(id, me.userId());
        return ResponseEntity.noContent().build();
    }
}
