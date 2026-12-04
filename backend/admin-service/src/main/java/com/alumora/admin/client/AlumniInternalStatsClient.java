package com.alumora.admin.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.List;
import java.util.Map;

@FeignClient(name = "ALUMNI-SERVICE", url = "${alumora.services.alumni-url:}", contextId = "alumniInternalStatsClient")
public interface AlumniInternalStatsClient {

    @PostMapping("/internal/alumni/mentors/count")
    Map<String, Long> countVerifiedMentors(
            @RequestHeader("X-Internal-Api-Key") String internalApiKey,
            @RequestBody List<Long> activeAlumniUserIds
    );
}
