package com.alumora.event.controller;

import com.alumora.event.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** Service-to-service only — guarded by InternalApiKeyFilter, never routed through the Gateway. */
@RestController
@RequestMapping("/internal/events")
public class InternalEventController {

    private final EventService eventService;

    public InternalEventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Long>> countPublishedEvents() {
        return ResponseEntity.ok(Map.of("count", eventService.countPublishedEvents()));
    }
}
