package com.alumora.student.controller;

import com.alumora.student.dto.CreateProfileRequest;
import com.alumora.student.service.StudentProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Service-to-service only — guarded by InternalApiKeyFilter, never routed through the Gateway. */
@RestController
@RequestMapping("/internal/students")
public class InternalStudentProfileController {

    private final StudentProfileService studentProfileService;

    public InternalStudentProfileController(StudentProfileService studentProfileService) {
        this.studentProfileService = studentProfileService;
    }

    @PostMapping("/profile")
    public ResponseEntity<Void> createInitialProfile(@Valid @RequestBody CreateProfileRequest request) {
        studentProfileService.createInitialProfile(request);
        return ResponseEntity.ok().build();
    }
}
