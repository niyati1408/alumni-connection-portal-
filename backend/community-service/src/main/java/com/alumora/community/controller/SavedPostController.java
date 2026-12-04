package com.alumora.community.controller;

import com.alumora.community.dto.PostResponse;
import com.alumora.community.security.AuthenticatedUser;
import com.alumora.community.service.PostService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/community/saved")
public class SavedPostController {

    private final PostService postService;

    public SavedPostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public ResponseEntity<Page<PostResponse>> listSaved(Authentication auth, @PageableDefault(size = 10) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(postService.listSaved(me.userId(), pageable));
    }
}
