package com.alumora.student.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "CONNECTION-SERVICE", path = "/internal/connections")
public interface ConnectionClient {

    @GetMapping("/are-connected")
    boolean areConnected(@RequestParam("userA") Long userA, @RequestParam("userB") Long userB);
}
