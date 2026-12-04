package com.alumora.admin.controller;

import com.alumora.admin.dto.*;
import com.alumora.admin.dto.external.AdminUserView;
import com.alumora.admin.dto.external.AlumniDirectoryView;
import com.alumora.admin.dto.external.EventView;
import com.alumora.admin.dto.external.PostView;
import com.alumora.admin.security.AuthenticatedUser;
import com.alumora.admin.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/**
 * Single unified surface for every admin action — this service proxies to
 * the owning service for each (forwarding the admin's own JWT) rather than
 * the frontend calling five different service prefixes directly, and logs
 * a ModerationAction audit entry for every action that changes something.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsResponse> getAnalytics() {
        return ResponseEntity.ok(adminService.getAnalytics());
    }

    @GetMapping("/users")
    public ResponseEntity<PageResult<AdminUserView>> listUsers(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(adminService.listUsers(page, size));
    }

    @PatchMapping("/users/{userId}/active")
    public ResponseEntity<AdminUserView> setUserActive(Authentication auth, @PathVariable Long userId, @Valid @RequestBody SetUserActiveRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(adminService.setUserActive(userId, request.active(), me));
    }

    @GetMapping("/alumni/unverified")
    public ResponseEntity<PageResult<AlumniDirectoryView>> listUnverifiedAlumni(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(adminService.listUnverifiedAlumni(page, size));
    }

    @PatchMapping("/alumni/{userId}/verify")
    public ResponseEntity<Void> verifyAlumni(Authentication auth, @PathVariable Long userId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        adminService.verifyAlumni(userId, me);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/posts")
    public ResponseEntity<PageResult<PostView>> listPosts(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(adminService.listPosts(page, size));
    }

    @DeleteMapping("/posts/{postId}")
    public ResponseEntity<Void> deletePost(Authentication auth, @PathVariable Long postId, @RequestBody(required = false) ModerationReasonRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        adminService.deletePost(postId, me, request != null ? request.reason() : null);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/events")
    public ResponseEntity<PageResult<EventView>> listEvents(
            @RequestParam(defaultValue = "upcoming") String when,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(adminService.listEvents(when, page, size));
    }

    @DeleteMapping("/events/{eventId}")
    public ResponseEntity<Void> cancelEvent(Authentication auth, @PathVariable Long eventId, @RequestBody(required = false) ModerationReasonRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        adminService.cancelEvent(eventId, me, request != null ? request.reason() : null);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/moderation-log")
    public ResponseEntity<Page<ModerationActionResponse>> getModerationLog(@PageableDefault(size = 30) Pageable pageable) {
        return ResponseEntity.ok(adminService.getModerationLog(pageable));
    }
}
