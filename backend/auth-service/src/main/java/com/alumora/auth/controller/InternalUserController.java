package com.alumora.auth.controller;

import com.alumora.auth.dto.InternalAuthStatsResponse;
import com.alumora.auth.dto.InternalUserResponse;
import com.alumora.auth.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Service-to-service only — guarded by InternalApiKeyFilter, never routed through the Gateway. */
@RestController
@RequestMapping("/internal/auth")
public class InternalUserController {

    private final AuthService authService;

    public InternalUserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/users/{userId}")
    public InternalUserResponse getUser(@PathVariable Long userId) {
        return authService.getInternalUser(userId);
    }

    @GetMapping("/statistics")
    public InternalAuthStatsResponse getStatistics() {
        return authService.getInternalStatistics();
    }
}
