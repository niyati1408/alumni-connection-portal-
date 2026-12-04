package com.alumora.gateway.security;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;

import java.util.List;

/**
 * Routes that don't require a JWT at the edge (registration, login, public
 * directory browsing, actuator health, etc). Every one of these is still
 * re-checked for authorization inside its own service where it matters —
 * this list only controls whether the gateway demands a token before
 * forwarding the request.
 */
@Component
@EnableConfigurationProperties(SecurityPathProperties.class)
public class PublicPathMatcher {

    private final AntPathMatcher matcher = new AntPathMatcher();

    private final List<String> publicPaths;

    public PublicPathMatcher(SecurityPathProperties properties) {
        this.publicPaths = properties.publicPaths();
    }

    public boolean isPublic(String path) {
        return publicPaths.stream().anyMatch(pattern -> matcher.match(pattern, path));
    }
}
