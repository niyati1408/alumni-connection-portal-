package com.alumora.connection.controller;

import com.alumora.connection.service.ConnectionService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Service-to-service only — guarded by InternalApiKeyFilter, never routed
 * through the Gateway. Chat Service checks this before allowing a
 * conversation/message; Student Service checks it before granting an
 * alumnus resume access.
 */
@RestController
@RequestMapping("/internal/connections")
public class InternalConnectionController {

    private final ConnectionService connectionService;

    public InternalConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @GetMapping("/are-connected")
    public boolean areConnected(@RequestParam Long userA, @RequestParam Long userB) {
        return connectionService.areConnected(userA, userB);
    }
}
