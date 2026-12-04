package com.alumora.connection.config;

import feign.RequestInterceptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Notifying a connection's other party isn't "acting as the caller" — it's a
 * system-to-system "please notify this user" call, so it carries the shared
 * internal secret rather than the caller's JWT (same pattern Auth Service
 * uses for its own Notification Service calls).
 */
@Configuration
public class FeignInternalAuthConfig {

    @Value("${alumora.internal-api-key}")
    private String internalApiKey;

    @Bean
    public RequestInterceptor internalApiKeyInterceptor() {
        return requestTemplate -> requestTemplate.header("X-Internal-Api-Key", internalApiKey);
    }
}
