package com.alumora.admin.client;

import com.alumora.admin.dto.PageResult;
import com.alumora.admin.dto.external.AdminUserView;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "AUTH-SERVICE")
public interface AuthAdminClient {

    @GetMapping("/api/auth/admin/users")
    PageResult<AdminUserView> listUsers(@RequestParam("page") int page, @RequestParam("size") int size);

    @PatchMapping("/api/auth/admin/users/{userId}/active")
    AdminUserView setActive(@PathVariable("userId") Long userId, @RequestBody SetActiveRequest request);

    record SetActiveRequest(Boolean active) {}
}
