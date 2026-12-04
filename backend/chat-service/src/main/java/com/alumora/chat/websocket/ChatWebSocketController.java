package com.alumora.chat.websocket;

import com.alumora.chat.dto.SendMessageRequest;
import com.alumora.chat.exception.NotConnectedException;
import com.alumora.chat.service.ChatService;
import com.alumora.chat.service.NotificationDispatcher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.Map;

@Controller
public class ChatWebSocketController {

    private static final Logger log = LoggerFactory.getLogger(ChatWebSocketController.class);
    private static final int PREVIEW_LENGTH = 80;

    private final ChatService chatService;
    private final NotificationDispatcher notificationDispatcher;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatWebSocketController(ChatService chatService, NotificationDispatcher notificationDispatcher, SimpMessagingTemplate messagingTemplate) {
        this.chatService = chatService;
        this.notificationDispatcher = notificationDispatcher;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/chat.send")
    public void send(Principal principal, SendMessageRequest request) {
        if (!(principal instanceof StompPrincipal sender)) {
            log.warn("Unauthorized or missing principal on /chat.send: {}", principal);
            return;
        }

        if (request == null || request.recipientId() == null || !StringUtils.hasText(request.content())) {
            sendError(sender.getName(), "Message must include a recipient and non-empty content");
            return;
        }

        try {
            ChatService.SentMessage sent = chatService.sendMessage(Long.valueOf(sender.getName()), sender.role(), request);

            // Deliver to the recipient, and echo back to the sender so their other open tabs/devices stay in sync.
            messagingTemplate.convertAndSendToUser(String.valueOf(sent.recipientId()), "/queue/messages", sent.message());
            messagingTemplate.convertAndSendToUser(sender.getName(), "/queue/messages", sent.message());

            String preview = request.content().length() > PREVIEW_LENGTH ? request.content().substring(0, PREVIEW_LENGTH) + "…" : request.content();
            notificationDispatcher.notifyNewMessage(sent.recipientId(), Long.valueOf(sender.getName()), sender.fullName(), preview);
        } catch (NotConnectedException e) {
            sendError(sender.getName(), e.getMessage());
        } catch (Exception e) {
            log.error("Failed to process chat message from user {}: {}", sender.getName(), e.getMessage(), e);
            sendError(sender.getName(), "Unable to send message. " + (e.getMessage() != null ? e.getMessage() : "Please try again later."));
        }
    }

    private void sendError(String userId, String message) {
        messagingTemplate.convertAndSendToUser(userId, "/queue/errors", Map.of("error", message));
    }
}
