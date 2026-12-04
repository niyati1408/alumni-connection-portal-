package com.alumora.chat.websocket;

import com.alumora.chat.security.JwtValidator;
import io.jsonwebtoken.Claims;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

/**
 * WebSocket auth happens here, not at the HTTP handshake — browsers can't
 * attach a custom Authorization header to the upgrade request, but the
 * STOMP protocol lets the client send one as a native header on the CONNECT
 * frame (the @stomp/stompjs client sets this via `connectHeaders`). A
 * rejected CONNECT throws, which closes the session before any subscription
 * or send is possible.
 */
@Component
public class JwtChannelInterceptor implements ChannelInterceptor {

    private final JwtValidator jwtValidator;

    public JwtChannelInterceptor(JwtValidator jwtValidator) {
        this.jwtValidator = jwtValidator;
    }

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Missing bearer token on STOMP CONNECT");
            }

            String token = authHeader.substring(7);
            Claims claims = jwtValidator.validate(token)
                    .orElseThrow(() -> new IllegalArgumentException("Invalid or expired token"));

            accessor.setUser(new StompPrincipal(claims.getSubject(), claims.get("role", String.class), claims.get("fullName", String.class)));
        }

        return message;
    }
}
