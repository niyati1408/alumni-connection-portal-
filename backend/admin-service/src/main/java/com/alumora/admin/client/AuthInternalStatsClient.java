package com.alumora.admin.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.List;

@FeignClient(name = "AUTH-SERVICE", url = "${alumora.services.auth-url:}", contextId = "authInternalStatsClient")
public interface AuthInternalStatsClient {

    @GetMapping("/internal/auth/statistics")
    AuthStatsView getStatistics(@RequestHeader("X-Internal-Api-Key") String internalApiKey);

    record AuthStatsView(long activeStudents, long totalAlumni, List<Long> activeAlumniUserIds) {}
}
