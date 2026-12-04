package com.alumora.community.controller;

import com.alumora.community.dto.*;
import com.alumora.community.security.AuthenticatedUser;
import com.alumora.community.service.DiscussionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

// Discussion threads are open to both students and alumni (Section 2: "Participate in
// community discussions" is listed for both roles), unlike post authoring.
@RestController
@RequestMapping("/api/community/discussions")
public class DiscussionController {

    private final DiscussionService discussionService;

    public DiscussionController(DiscussionService discussionService) {
        this.discussionService = discussionService;
    }

    @PostMapping
    public ResponseEntity<ThreadResponse> createThread(Authentication auth, @Valid @RequestBody CreateThreadRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = discussionService.createThread(me.userId(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<Page<ThreadResponse>> listThreads(
            @RequestParam(required = false) String category, @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(discussionService.listThreads(category, pageable));
    }

    @GetMapping("/{threadId}")
    public ResponseEntity<ThreadResponse> getThread(@PathVariable Long threadId) {
        return ResponseEntity.ok(discussionService.getThread(threadId));
    }

    @DeleteMapping("/{threadId}")
    public ResponseEntity<Void> deleteThread(Authentication auth, @PathVariable Long threadId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        discussionService.deleteThread(threadId, me.userId(), me.role());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{threadId}/replies")
    public ResponseEntity<ReplyResponse> addReply(Authentication auth, @PathVariable Long threadId, @Valid @RequestBody CreateReplyRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = discussionService.addReply(threadId, me.userId(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{threadId}/replies")
    public ResponseEntity<Page<ReplyResponse>> listReplies(@PathVariable Long threadId, @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(discussionService.listReplies(threadId, pageable));
    }
}
