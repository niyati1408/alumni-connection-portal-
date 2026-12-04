package com.alumora.connection.controller;

import com.alumora.connection.dto.*;
import com.alumora.connection.security.AuthenticatedUser;
import com.alumora.connection.service.ConnectionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService connectionService;

    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @PostMapping("/requests")
    public ResponseEntity<ConnectionResponse> sendRequest(Authentication auth, @Valid @RequestBody SendConnectionRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = connectionService.sendRequest(me.userId(), me.role(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/requests/{id}/accept")
    public ResponseEntity<ConnectionResponse> accept(Authentication auth, @PathVariable Long id) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(connectionService.accept(id, me.userId(), me.fullName()));
    }

    @PatchMapping("/requests/{id}/reject")
    public ResponseEntity<ConnectionResponse> reject(Authentication auth, @PathVariable Long id) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(connectionService.reject(id, me.userId()));
    }

    @DeleteMapping("/requests/{id}")
    public ResponseEntity<Void> cancel(Authentication auth, @PathVariable Long id) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        connectionService.cancel(id, me.userId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(Authentication auth, @PathVariable Long id) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        connectionService.remove(id, me.userId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/requests/received")
    public ResponseEntity<Page<ConnectionResponse>> listReceived(
            Authentication auth,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 20) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(connectionService.listReceived(me.userId(), status, pageable));
    }

    @GetMapping("/requests/sent")
    public ResponseEntity<Page<ConnectionResponse>> listSent(
            Authentication auth,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 20) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(connectionService.listSent(me.userId(), status, pageable));
    }

    @GetMapping
    public ResponseEntity<Page<ConnectionResponse>> listConnections(Authentication auth, @PageableDefault(size = 20) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(connectionService.listConnections(me.userId(), pageable));
    }

    @GetMapping("/status/{otherUserId}")
    public ResponseEntity<ConnectionStatusResponse> getStatus(Authentication auth, @PathVariable Long otherUserId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(connectionService.getStatus(me.userId(), otherUserId));
    }
}
