package com.alumora.student.controller;

import com.alumora.student.dto.RequestResumeReviewRequest;
import com.alumora.student.dto.StudentProfileResponse;
import com.alumora.student.dto.StudentProfileSummary;
import com.alumora.student.dto.StudentPublicProfile;
import com.alumora.student.dto.UpdateStudentProfileRequest;
import com.alumora.student.security.AuthenticatedUser;
import com.alumora.student.service.StudentProfileService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.security.Principal;

@RestController
@RequestMapping("/api/students")
public class StudentProfileController {

    private final StudentProfileService studentProfileService;

    public StudentProfileController(StudentProfileService studentProfileService) {
        this.studentProfileService = studentProfileService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentProfileResponse> getOwnProfile(Principal principal) {
        return ResponseEntity.ok(studentProfileService.getByUserId(Long.valueOf(principal.getName())));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentProfileResponse> updateOwnProfile(Principal principal, @Valid @RequestBody UpdateStudentProfileRequest request) {
        return ResponseEntity.ok(studentProfileService.updateOwnProfile(Long.valueOf(principal.getName()), request));
    }

    @PostMapping(value = "/me/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> uploadResume(Principal principal, @RequestParam("file") MultipartFile file) {
        studentProfileService.uploadResume(Long.valueOf(principal.getName()), file);
        return ResponseEntity.ok().build();
    }

    // Section 2: "Request career guidance or referral support" — only to an alumnus you're
    // already connected with (checked server-side, not just hidden in the UI).
    @PostMapping("/me/resume-review-requests")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> requestResumeReview(Authentication auth, @Valid @RequestBody RequestResumeReviewRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        studentProfileService.requestResumeReview(me.userId(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.ACCEPTED).build();
    }

    // Self, ADMIN, or a connected alumnus get the full profile (skills, bio). Any other
    // authenticated user gets the minimal /public view instead (e.g. before connecting).
    @GetMapping("/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId.toString() == authentication.name or " +
            "(hasRole('ALUMNI') and @connectionAccessChecker.isConnectedViewer(#userId, authentication.name))")
    public ResponseEntity<StudentProfileResponse> getProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(studentProfileService.getByUserId(userId));
    }

    @GetMapping("/{userId}/public")
    public ResponseEntity<StudentPublicProfile> getPublicProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(studentProfileService.getPublicByUserId(userId));
    }

    // Self, ADMIN, or a connected alumnus (Section 2: "alumni review student resumes").
    @GetMapping("/{userId}/resume")
    @PreAuthorize("hasRole('ADMIN') or #userId.toString() == authentication.name or " +
            "(hasRole('ALUMNI') and @connectionAccessChecker.isConnectedViewer(#userId, authentication.name))")
    public ResponseEntity<byte[]> downloadResume(@PathVariable Long userId) {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        studentProfileService.streamResume(userId, buffer);
        String filename = studentProfileService.getResumeFilename(userId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(buffer.toByteArray());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<StudentProfileSummary>> search(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer batchYear,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String query,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(studentProfileService.search(department, batchYear, skill, query, pageable));
    }
}
