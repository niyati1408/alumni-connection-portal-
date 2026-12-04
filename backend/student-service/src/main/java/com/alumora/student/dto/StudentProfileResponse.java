package com.alumora.student.dto;

import com.alumora.student.entity.StudentProfile;

import java.time.Instant;
import java.util.List;

public record StudentProfileResponse(
        Long id,
        Long userId,
        String fullName,
        String department,
        Integer batchYear,
        String bio,
        String avatarUrl,
        boolean hasResume,
        String resumeOriginalFilename,
        List<String> skills,
        boolean profileCompleted,
        Instant updatedAt
) {
    public static StudentProfileResponse from(StudentProfile profile) {
        return new StudentProfileResponse(
                profile.getId(),
                profile.getUserId(),
                profile.getFullName(),
                profile.getDepartment(),
                profile.getBatchYear(),
                profile.getBio(),
                profile.getAvatarUrl(),
                profile.getResumeUrl() != null,
                profile.getResumeOriginalFilename(),
                profile.getSkills().stream().map(s -> s.getSkillName()).toList(),
                profile.isProfileCompleted(),
                profile.getUpdatedAt()
        );
    }
}
