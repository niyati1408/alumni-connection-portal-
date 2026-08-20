package com.alumora.student.dto;

import com.alumora.student.entity.StudentProfile;

import java.time.LocalDateTime;

public record StudentProfileDto(
        Long id, String name, String email, String department, Integer batch,
        String skills, String bio, String resumeUrl, String careerInterests,
        LocalDateTime createdAt, LocalDateTime updatedAt
) {
    public static StudentProfileDto from(StudentProfile p) {
        return new StudentProfileDto(p.getId(), p.getName(), p.getEmail(), p.getDepartment(), p.getBatch(),
                p.getSkills(), p.getBio(), p.getResumeUrl(), p.getCareerInterests(),
                p.getCreatedAt(), p.getUpdatedAt());
    }
}
