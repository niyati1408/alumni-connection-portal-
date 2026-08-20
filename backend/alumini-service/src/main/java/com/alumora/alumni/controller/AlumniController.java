package com.alumora.alumni.controller;

import com.alumora.alumni.dto.AlumniProfileDto;
import com.alumora.alumni.dto.AlumniUpdateRequest;
import com.alumora.alumni.dto.ProfileSummaryDto;
import com.alumora.alumni.security.SecurityUtil;
import com.alumora.alumni.service.AlumniService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import java.util.Map;

@RestController
@RequestMapping("/api/alumni")
@RequiredArgsConstructor
public class AlumniController {

    private final AlumniService alumniService;

    @GetMapping("/me")
    public AlumniProfileDto myProfile() {
        return alumniService.getProfile(SecurityUtil.currentUserId());
    }

    @PutMapping("/me")
    public AlumniProfileDto updateMyProfile(@Valid @RequestBody AlumniUpdateRequest request) {
        return alumniService.upsertProfile(SecurityUtil.currentUserId(), request);
    }

    @GetMapping("/search")
    public List<AlumniProfileDto> search(@RequestParam(required = false) String name,
                                         @RequestParam(required = false) String company,
                                         @RequestParam(required = false) String department,
                                         @RequestParam(required = false) Integer batch,
                                         @RequestParam(required = false) String skill) {
        return alumniService.search(name, company, department, batch, skill);
    }

    @GetMapping("/{userId}")
    public AlumniProfileDto getProfile(@PathVariable Long userId) {
        return alumniService.getProfile(userId);
    }
}
