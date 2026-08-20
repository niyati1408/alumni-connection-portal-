package com.alumora.alumni.dto;

import com.alumora.alumni.entity.AlumniProfile;

import java.time.LocalDateTime;

public record AlumniProfileDto(
        Long id, String name, String email, String department, Integer batch,
        String organization, String designation, Integer experienceYears,
        String skills, String achievements, String careerJourney, String companyInsights,
        String linkedinUrl, boolean referralAvailable, boolean mentoringAvailable,
        LocalDateTime createdAt, LocalDateTime updatedAt
) {
    public static AlumniProfileDto from(AlumniProfile p) {
        return new AlumniProfileDto(p.getId(), p.getName(), p.getEmail(), p.getDepartment(), p.getBatch(),
                p.getOrganization(), p.getDesignation(), p.getExperienceYears(),
                p.getSkills(), p.getAchievements(), p.getCareerJourney(), p.getCompanyInsights(),
                p.getLinkedinUrl(), p.isReferralAvailable(), p.isMentoringAvailable(),
                p.getCreatedAt(), p.getUpdatedAt());
    }
}
