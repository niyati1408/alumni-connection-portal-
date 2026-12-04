package com.alumora.alumni.dto;

import com.alumora.alumni.entity.AlumniProfile;

import java.time.Instant;
import java.util.List;

public record AlumniProfileResponse(
        Long id,
        Long userId,
        String fullName,
        String company,
        String designation,
        String department,
        Integer batchYear,
        Integer experienceYears,
        String bio,
        String avatarUrl,
        boolean verified,
        List<String> skills,
        List<AchievementResponse> achievements,
        boolean profileCompleted,
        Instant updatedAt
) {
    public static AlumniProfileResponse from(AlumniProfile profile) {
        return new AlumniProfileResponse(
                profile.getId(),
                profile.getUserId(),
                profile.getFullName(),
                profile.getCompany(),
                profile.getDesignation(),
                profile.getDepartment(),
                profile.getBatchYear(),
                profile.getExperienceYears(),
                profile.getBio(),
                profile.getAvatarUrl(),
                profile.isVerified(),
                profile.getSkills().stream().map(s -> s.getSkillName()).toList(),
                profile.getAchievements().stream().map(AchievementResponse::from).toList(),
                profile.isProfileCompleted(),
                profile.getUpdatedAt()
        );
    }
}
