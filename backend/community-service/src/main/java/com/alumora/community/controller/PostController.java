package com.alumora.community.controller;

import com.alumora.community.dto.*;
import com.alumora.community.security.AuthenticatedUser;
import com.alumora.community.service.PostService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/community/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    // Publishing a post is an alumni-authoring feature (Section 2); students consume,
    // comment, like, and save, but don't author posts themselves.
    @PostMapping
    @PreAuthorize("hasRole('ALUMNI')")
    public ResponseEntity<PostResponse> createPost(Authentication auth, @Valid @RequestBody CreatePostRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = postService.createPost(me.userId(), me.role(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<Page<PostResponse>> listFeed(Authentication auth, @PageableDefault(size = 10) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(postService.listFeed(me.userId(), pageable));
    }

    @GetMapping("/{postId}")
    public ResponseEntity<PostResponse> getPost(Authentication auth, @PathVariable Long postId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(postService.getPost(postId, me.userId()));
    }

    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(Authentication auth, @PathVariable Long postId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        postService.deletePost(postId, me.userId(), me.role());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{postId}/comments")
    public ResponseEntity<CommentResponse> addComment(Authentication auth, @PathVariable Long postId, @Valid @RequestBody CreateCommentRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = postService.addComment(postId, me.userId(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{postId}/comments")
    public ResponseEntity<Page<CommentResponse>> listComments(@PathVariable Long postId, @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(postService.listComments(postId, pageable));
    }

    @DeleteMapping("/{postId}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(Authentication auth, @PathVariable Long postId, @PathVariable Long commentId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        postService.deleteComment(postId, commentId, me.userId(), me.role());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{postId}/like")
    public ResponseEntity<Void> likePost(Authentication auth, @PathVariable Long postId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        postService.likePost(postId, me.userId(), me.fullName());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{postId}/like")
    public ResponseEntity<Void> unlikePost(Authentication auth, @PathVariable Long postId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        postService.unlikePost(postId, me.userId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{postId}/save")
    public ResponseEntity<Void> savePost(Authentication auth, @PathVariable Long postId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        postService.savePost(postId, me.userId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{postId}/save")
    public ResponseEntity<Void> unsavePost(Authentication auth, @PathVariable Long postId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        postService.unsavePost(postId, me.userId());
        return ResponseEntity.noContent().build();
    }
}
