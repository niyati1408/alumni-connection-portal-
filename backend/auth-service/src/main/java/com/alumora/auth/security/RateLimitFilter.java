package com.alumora.auth.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory, per-instance rate limiting for abuse-prone auth endpoints
 * (Section 5 of the spec). Keyed by client IP. If this service is ever
 * scaled to multiple instances behind the gateway, swap the in-memory bucket
 * cache for a Redis-backed Bucket4j proxy manager — flagged here rather than
 * built speculatively since a distributed limiter isn't needed yet.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final Map<String, Integer> LIMITED_PATHS = Map.of(
            "/api/auth/login", 10,
            "/api/auth/register", 5,
            "/api/auth/send-otp", 5,
            "/api/auth/verify-otp", 10,
            "/api/auth/forgot-password", 5,
            "/api/auth/reset-password", 5
    );

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                     @NonNull HttpServletResponse response,
                                     @NonNull FilterChain filterChain) throws ServletException, IOException {
        Integer limitPerMinute = LIMITED_PATHS.get(request.getRequestURI());

        if (limitPerMinute != null) {
            String key = request.getRequestURI() + "|" + clientIp(request);
            Bucket bucket = buckets.computeIfAbsent(key, k -> newBucket(limitPerMinute));

            if (!bucket.tryConsume(1)) {
                response.setStatus(429);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"TOO_MANY_REQUESTS\",\"message\":\"Too many attempts, try again shortly\"}");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    private Bucket newBucket(int limitPerMinute) {
        Bandwidth limit = Bandwidth.builder().capacity(limitPerMinute).refillGreedy(limitPerMinute, Duration.ofMinutes(1)).build();
        return Bucket.builder().addLimit(limit).build();
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
