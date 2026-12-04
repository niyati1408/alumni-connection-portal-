package com.alumora.admin.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.Map;

@FeignClient(name = "EVENT-SERVICE", url = "${alumora.services.event-url:}", contextId = "eventInternalStatsClient")
public interface EventInternalStatsClient {

    @GetMapping("/internal/events/count")
    Map<String, Long> countPublishedEvents(@RequestHeader("X-Internal-Api-Key") String internalApiKey);
}
