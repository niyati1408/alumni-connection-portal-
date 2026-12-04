package com.alumora.alumni.controller;

import com.alumora.alumni.dto.*;
import com.alumora.alumni.service.AlumniProfileService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/alumni")
public class AlumniProfileController {

    private final AlumniProfileService alumniProfileService;

    public AlumniProfileController(AlumniProfileService alumniProfileService) {
        this.alumniProfileService = alumniProfileService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('ALUMNI')")
    public ResponseEntity<AlumniProfileResponse> getOwnProfile(Principal principal) {
        return ResponseEntity.ok(alumniProfileService.getByUserId(Long.valueOf(principal.getName())));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('ALUMNI')")
    public ResponseEntity<AlumniProfileResponse> updateOwnProfile(Principal principal, @Valid @RequestBody UpdateAlumniProfileRequest request) {
        return ResponseEntity.ok(alumniProfileService.updateOwnProfile(Long.valueOf(principal.getName()), request));
    }

    @PostMapping("/me/achievements")
    @PreAuthorize("hasRole('ALUMNI')")
    public ResponseEntity<AchievementResponse> addAchievement(Principal principal, @Valid @RequestBody AchievementRequest request) {
        return ResponseEntity.ok(alumniProfileService.addAchievement(Long.valueOf(principal.getName()), request));
    }

    @DeleteMapping("/me/achievements/{achievementId}")
    @PreAuthorize("hasRole('ALUMNI')")
    public ResponseEntity<Void> removeAchievement(Principal principal, @PathVariable Long achievementId) {
        alumniProfileService.removeAchievement(Long.valueOf(principal.getName()), achievementId);
        return ResponseEntity.noContent().build();
    }

    // Any authenticated role can view an alumni profile — this is the public-facing directory profile page.
    @GetMapping("/{userId}")
    public ResponseEntity<AlumniProfileResponse> getProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(alumniProfileService.getByUserId(userId));
    }

    @PatchMapping("/{userId}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AlumniProfileResponse> verify(Principal principal, @PathVariable Long userId) {
        return ResponseEntity.ok(alumniProfileService.verify(userId, Long.valueOf(principal.getName())));
    }

    // Backs the admin verification queue (Section 2: "Profile verification").
    @GetMapping("/admin/unverified")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AlumniDirectorySummary>> listUnverified(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(alumniProfileService.listUnverified(pageable));
    }

    // The actual Alumni Directory feature (Section 2/11): students search alumni by
    // department, batch year, company, or skills. Open to any authenticated role.
    @GetMapping("/search")
    public ResponseEntity<Page<AlumniDirectorySummary>> search(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer batchYear,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "false") boolean verifiedOnly,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(alumniProfileService.searchDirectory(department, batchYear, company, skill, query, verifiedOnly, pageable));
    }
}
