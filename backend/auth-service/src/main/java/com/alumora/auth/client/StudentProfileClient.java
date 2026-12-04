package com.alumora.auth.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Internal, service-to-service only contract — not exposed through the
 * gateway. Auth Service calls this right after registration so a profile
 * row always exists rather than being lazily created on first visit.
 */
@FeignClient(name = "STUDENT-SERVICE", path = "/internal/students")
public interface StudentProfileClient {

    @PostMapping("/profile")
    void createInitialProfile(@RequestBody CreateProfileRequest request);

    record CreateProfileRequest(Long userId, String fullName) {}
}
