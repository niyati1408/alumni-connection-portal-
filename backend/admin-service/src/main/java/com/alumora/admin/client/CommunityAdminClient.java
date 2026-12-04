package com.alumora.admin.client;

import com.alumora.admin.dto.PageResult;
import com.alumora.admin.dto.external.PostView;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "COMMUNITY-SERVICE")
public interface CommunityAdminClient {

    @GetMapping("/api/community/posts")
    PageResult<PostView> listPosts(@RequestParam("page") int page, @RequestParam("size") int size);

    @DeleteMapping("/api/community/posts/{id}")
    void deletePost(@PathVariable("id") Long id);

    @GetMapping("/api/community/discussions")
    PageResult<Object> listThreads(@RequestParam("page") int page, @RequestParam("size") int size);
}
