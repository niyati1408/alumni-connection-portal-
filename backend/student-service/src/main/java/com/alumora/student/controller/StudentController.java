package com.alumora.student.controller;

import com.alumora.student.dto.ProfileSummaryDto;
import com.alumora.student.dto.ProfileUpdateRequest;
import com.alumora.student.dto.ResumeUploadResponse;
import com.alumora.student.dto.StudentProfileDto;
import com.alumora.student.security.SecurityUtil;
import com.alumora.student.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/me")
    public StudentProfileDto myProfile() {
        return studentService.getProfile(SecurityUtil.currentUserId());
    }

    @PutMapping("/me")
    public StudentProfileDto updateMyProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return studentService.upsertProfile(SecurityUtil.currentUserId(), request);
    }

    @PostMapping(value = "/me/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResumeUploadResponse uploadResume(@RequestPart("file") MultipartFile file) {
        StudentProfileDto dto = studentService.uploadResume(SecurityUtil.currentUserId(), file);
        return new ResumeUploadResponse(dto.id(), dto.resumeUrl());
    }

    @GetMapping("/search")
    public List<StudentProfileDto> search(@RequestParam(required = false) String name,
                                          @RequestParam(required = false) String department,
                                          @RequestParam(required = false) Integer batch,
                                          @RequestParam(required = false) String skill) {
        return studentService.search(name, department, batch, skill);
    }

    @GetMapping("/{userId}")
    public StudentProfileDto getProfile(@PathVariable Long userId) {
        return studentService.getProfile(userId);
    }
}
