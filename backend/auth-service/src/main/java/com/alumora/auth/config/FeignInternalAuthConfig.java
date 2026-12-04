package com.alumora.auth.config;

import feign.RequestInterceptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Every Feign client in this service calls another service's /internal/**
 * endpoints on behalf of the system itself, not a signed-in user (e.g. the
 * "create initial profile" call during registration happens before the new
 * user has a JWT at all). So instead of forwarding a user Authorization
 * header, these calls carry a shared internal secret that the callee
 * validates before the request reaches its controller.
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
