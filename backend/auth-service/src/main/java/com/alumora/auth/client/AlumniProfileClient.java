package com.alumora.auth.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "ALUMNI-SERVICE", path = "/internal/alumni")
public interface AlumniProfileClient {

    @PostMapping("/profile")
    void createInitialProfile(@RequestBody CreateProfileRequest request);

    record CreateProfileRequest(Long userId, String fullName) {}
}
