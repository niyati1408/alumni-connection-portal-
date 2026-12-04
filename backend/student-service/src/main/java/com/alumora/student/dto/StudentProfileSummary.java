package com.alumora.student.dto;

import com.alumora.student.entity.StudentProfile;

public record StudentProfileSummary(
        Long id,
        Long userId,
        String fullName,
        String department,
        Integer batchYear,
        boolean hasResume
) {
    public static StudentProfileSummary from(StudentProfile profile) {
        return new StudentProfileSummary(
                profile.getId(), profile.getUserId(), profile.getFullName(),
                profile.getDepartment(), profile.getBatchYear(), profile.getResumeUrl() != null
        );
    }
}
