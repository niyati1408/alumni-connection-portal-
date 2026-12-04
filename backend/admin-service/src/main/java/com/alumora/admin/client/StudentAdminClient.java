package com.alumora.admin.client;

import com.alumora.admin.dto.PageResult;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "STUDENT-SERVICE")
public interface StudentAdminClient {

    @GetMapping("/api/students")
    PageResult<Object> countAll(@RequestParam("page") int page, @RequestParam("size") int size);
}
