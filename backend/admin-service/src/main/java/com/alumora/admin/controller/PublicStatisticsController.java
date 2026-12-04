package com.alumora.admin.controller;

import com.alumora.admin.dto.PublicStatisticsResponse;
import com.alumora.admin.service.PublicStatisticsService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
public class PublicStatisticsController {

    private final PublicStatisticsService publicStatisticsService;

    public PublicStatisticsController(PublicStatisticsService publicStatisticsService) {
        this.publicStatisticsService = publicStatisticsService;
    }

    @GetMapping("/statistics")
    public ResponseEntity<PublicStatisticsResponse> getStatistics() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(publicStatisticsService.getStatistics());
    }
}
