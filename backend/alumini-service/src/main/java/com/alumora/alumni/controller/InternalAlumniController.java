package com.alumora.alumni.controller;

import com.alumora.alumni.dto.AlumniProfileDto;
import com.alumora.alumni.dto.ProfileSummaryDto;
import com.alumora.alumni.service.AlumniService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** Internal APIs used by other microservices (protected by InternalKeyFilter). */
@RestController
@RequestMapping("/api/internal/alumni")
@RequiredArgsConstructor
public class InternalAlumniController {

    private final AlumniService alumniService;

    @GetMapping("/summary/{userId}")
    public ProfileSummaryDto summary(@PathVariable Long userId) {
        return alumniService.summary(userId);
    }

    @GetMapping("/count")
    public Map<String, Long> count() {
        return Map.of("count", alumniService.count());
    }

    @GetMapping("/{userId}")
    public AlumniProfileDto get(@PathVariable Long userId) {
        return alumniService.getProfile(userId);
    }
}
