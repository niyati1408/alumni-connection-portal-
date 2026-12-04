package com.alumora.gateway.security;

import io.jsonwebtoken.Claims;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Optional;

/**
 * Edge JWT check. Validates signature + expiry and, on success, injects
 * X-User-Id / X-User-Role / X-User-Email headers so downstream services
 * don't have to re-parse the token just to know who's calling — but the
 * original Authorization header is still forwarded unchanged, because each
 * service independently re-validates the JWT itself (see docs/architecture.md:
 * edge-only auth is not sufficient).
 */
@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    private final JwtValidator jwtValidator;
    private final PublicPathMatcher publicPathMatcher;

    public JwtAuthenticationFilter(JwtValidator jwtValidator, PublicPathMatcher publicPathMatcher) {
        this.jwtValidator = jwtValidator;
        this.publicPathMatcher = publicPathMatcher;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        if (publicPathMatcher.isPublic(path)) {
            return chain.filter(exchange);
        }

        String authHeader = exchange.getRequest().getHeaders().getFirst("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return unauthorized(exchange, "Missing bearer token");
        }

        String token = authHeader.substring(7);
        Optional<Claims> claims = jwtValidator.validate(token);
        if (claims.isEmpty()) {
            return unauthorized(exchange, "Invalid or expired token");
        }

        Claims c = claims.get();
        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .header("X-User-Id", c.getSubject())
                .header("X-User-Role", String.valueOf(c.get("role")))
                .header("X-User-Email", String.valueOf(c.get("email")))
                .build();

        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(HttpStatus.UNAUTHORIZED);
        response.getHeaders().add("Content-Type", "application/json");
        byte[] body = ("{\"error\":\"UNAUTHORIZED\",\"message\":\"" + message + "\"}").getBytes();
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body)));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
