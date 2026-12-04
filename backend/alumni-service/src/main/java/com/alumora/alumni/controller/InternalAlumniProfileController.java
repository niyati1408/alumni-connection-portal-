package com.alumora.alumni.controller;

import com.alumora.alumni.dto.CreateProfileRequest;
import com.alumora.alumni.service.AlumniProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Service-to-service only — guarded by InternalApiKeyFilter, never routed through the Gateway. */
@RestController
@RequestMapping("/internal/alumni")
public class InternalAlumniProfileController {

    private final AlumniProfileService alumniProfileService;

    public InternalAlumniProfileController(AlumniProfileService alumniProfileService) {
        this.alumniProfileService = alumniProfileService;
    }

    @PostMapping("/profile")
    public ResponseEntity<Void> createInitialProfile(@Valid @RequestBody CreateProfileRequest request) {
        alumniProfileService.createInitialProfile(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/mentors/count")
    public ResponseEntity<Map<String, Long>> countVerifiedMentors(@RequestBody(required = false) List<Long> activeAlumniUserIds) {
        long count = alumniProfileService.countVerifiedMentors(activeAlumniUserIds);
        return ResponseEntity.ok(Map.of("count", count));
    }
}
