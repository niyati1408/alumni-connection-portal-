package com.alumora.alumni.dto;

import com.alumora.alumni.entity.AlumniProfile;

import java.util.List;

public record AlumniDirectorySummary(
        Long userId,
        String fullName,
        String company,
        String designation,
        String department,
        Integer batchYear,
        String avatarUrl,
        boolean verified,
        List<String> skills
) {
    public static AlumniDirectorySummary from(AlumniProfile profile) {
        return new AlumniDirectorySummary(
                profile.getUserId(), profile.getFullName(), profile.getCompany(), profile.getDesignation(),
                profile.getDepartment(), profile.getBatchYear(), profile.getAvatarUrl(), profile.isVerified(),
                profile.getSkills().stream().map(s -> s.getSkillName()).toList()
        );
    }
}
