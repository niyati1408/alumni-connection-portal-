package com.alumora.student.dto;

import com.alumora.student.entity.StudentProfile;

/**
 * Minimal, non-sensitive view of a student — visible to any authenticated
 * user (unlike the full profile, which is self-or-ADMIN only). Exists so an
 * alumnus receiving a connection request can see who it's from. Never
 * includes the resume — that stays gated separately.
 */
public record StudentPublicProfile(Long userId, String fullName, String department, Integer batchYear, String avatarUrl) {
    public static StudentPublicProfile from(StudentProfile profile) {
        return new StudentPublicProfile(profile.getUserId(), profile.getFullName(), profile.getDepartment(), profile.getBatchYear(), profile.getAvatarUrl());
    }
}
