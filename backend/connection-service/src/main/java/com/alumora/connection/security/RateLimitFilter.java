package com.alumora.connection.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * Rate-limits sending connection requests (Section 5: "connection requests"
 * is explicitly named alongside login/password-reset as needing this). Runs
 * after JwtAuthFilter so it can key on the authenticated user rather than
 * IP — a more precise abuse control for an authenticated action than the
 * per-IP limiting used on Auth Service's pre-login endpoints.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int LIMIT_PER_MINUTE = 10;

    private final ConcurrentMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                     @NonNull HttpServletResponse response,
                                     @NonNull FilterChain filterChain) throws ServletException, IOException {
        boolean isSendRequest = "POST".equalsIgnoreCase(request.getMethod()) && "/api/connections/requests".equals(request.getRequestURI());

        if (isSendRequest) {
            var authentication = SecurityContextHolder.getContext().getAuthentication();
            String key = authentication != null ? authentication.getName() : request.getRemoteAddr();
            Bucket bucket = buckets.computeIfAbsent(key, k -> newBucket());

            if (!bucket.tryConsume(1)) {
                response.setStatus(429);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"TOO_MANY_REQUESTS\",\"message\":\"Too many connection requests, try again shortly\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private Bucket newBucket() {
        Bandwidth limit = Bandwidth.builder().capacity(LIMIT_PER_MINUTE).refillGreedy(LIMIT_PER_MINUTE, Duration.ofMinutes(1)).build();
        return Bucket.builder().addLimit(limit).build();
    }
}
