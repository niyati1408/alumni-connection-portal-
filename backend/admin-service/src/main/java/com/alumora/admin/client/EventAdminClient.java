package com.alumora.admin.client;

import com.alumora.admin.dto.PageResult;
import com.alumora.admin.dto.external.EventView;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "EVENT-SERVICE")
public interface EventAdminClient {

    @GetMapping("/api/events")
    PageResult<EventView> listEvents(@RequestParam("when") String when, @RequestParam("page") int page, @RequestParam("size") int size);

    @DeleteMapping("/api/events/{id}")
    void cancelEvent(@PathVariable("id") Long id);
}
