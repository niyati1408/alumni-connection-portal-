package com.alumora.student.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Guards /internal/** — these routes are never exposed through the Gateway's
 * route table, so this is defense in depth for service-to-service calls that
 * carry no end-user JWT (e.g. Auth Service creating the initial profile row
 * during registration, before the new user has a token at all).
 */
@Component
public class InternalApiKeyFilter extends OncePerRequestFilter {

    @Value("${alumora.internal-api-key}")
    private String expectedApiKey;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                     @NonNull HttpServletResponse response,
                                     @NonNull FilterChain filterChain) throws ServletException, IOException {
        if (request.getRequestURI().startsWith("/internal/")) {
            String providedKey = request.getHeader("X-Internal-Api-Key");
            if (providedKey == null || !providedKey.equals(expectedApiKey)) {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"FORBIDDEN\",\"message\":\"Missing or invalid internal API key\"}");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
