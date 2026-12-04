package com.alumora.admin.client;

import com.alumora.admin.dto.PageResult;
import com.alumora.admin.dto.external.AlumniDirectoryView;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "ALUMNI-SERVICE")
public interface AlumniAdminClient {

    @GetMapping("/api/alumni/admin/unverified")
    PageResult<AlumniDirectoryView> listUnverified(@RequestParam("page") int page, @RequestParam("size") int size);

    @GetMapping("/api/alumni/search")
    PageResult<AlumniDirectoryView> countAll(@RequestParam("page") int page, @RequestParam("size") int size);

    @PatchMapping("/api/alumni/{userId}/verify")
    void verify(@PathVariable("userId") Long userId);
}
