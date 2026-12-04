package com.alumora.chat.websocket;

import java.security.Principal;

/**
 * getName() returns the userId as a string — that's what Spring's
 * convertAndSendToUser(...) matches against, and what the STOMP client
 * subscribes as /user/queue/**. role/fullName ride along so the message
 * handler doesn't have to re-parse the JWT.
 */
public record StompPrincipal(String userId, String role, String fullName) implements Principal {

    @Override
    public String getName() {
        return userId;
    }
}
