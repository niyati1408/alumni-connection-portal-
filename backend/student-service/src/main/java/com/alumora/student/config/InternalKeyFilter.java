package com.alumora.student.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Protects /api/internal/** endpoints (used only by other microservices).
 * A valid X-Internal-Key header authenticates the caller as ROLE_INTERNAL.
 * These endpoints are not exposed through the API Gateway.
 */
@Component
public class InternalKeyFilter extends OncePerRequestFilter {

    @Value("${alumora.internal-key}")
    private String internalKey;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();
        if (path.startsWith("/api/internal/")) {
            String key = request.getHeader("X-Internal-Key");
            if (internalKey.equals(key)) {
                SecurityContextHolder.getContext().setAuthentication(
                        new UsernamePasswordAuthenticationToken("internal", null,
                                List.of(new SimpleGrantedAuthority("ROLE_INTERNAL"))));
            } else {
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Forbidden: missing or invalid internal key");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
