package com.alumora.alumni.service;

import com.alumora.alumni.dto.AlumniProfileDto;
import com.alumora.alumni.dto.AlumniUpdateRequest;
import com.alumora.alumni.dto.ProfileSummaryDto;
import com.alumora.alumni.entity.AlumniProfile;
import com.alumora.alumni.repository.AlumniProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AlumniService {

    private final AlumniProfileRepository profileRepository;

    @Transactional
    public AlumniProfileDto upsertProfile(Long userId, AlumniUpdateRequest req) {
        AlumniProfile profile = profileRepository.findById(userId).orElseGet(() ->
                AlumniProfile.builder().id(userId).build());
        profile.setName(req.name().trim());
        profile.setEmail(req.email().toLowerCase().trim());
        profile.setDepartment(req.department());
        profile.setBatch(req.batch());
        profile.setOrganization(req.organization());
        profile.setDesignation(req.designation());
        profile.setExperienceYears(req.experienceYears());
        profile.setSkills(req.skills());
        profile.setAchievements(req.achievements());
        profile.setCareerJourney(req.careerJourney());
        profile.setCompanyInsights(req.companyInsights());
        profile.setLinkedinUrl(req.linkedinUrl());
        profile.setReferralAvailable(Boolean.TRUE.equals(req.referralAvailable()));
        profile.setMentoringAvailable(Boolean.TRUE.equals(req.mentoringAvailable()));
        return AlumniProfileDto.from(profileRepository.save(profile));
    }

    public AlumniProfileDto getProfile(Long userId) {
        return AlumniProfileDto.from(findProfile(userId));
    }

    public List<AlumniProfileDto> search(String name, String company, String department,
                                         Integer batch, String skill) {
        return profileRepository.search(blankToNull(name), blankToNull(company), blankToNull(department),
                        batch, blankToNull(skill))
                .stream().map(AlumniProfileDto::from).toList();
    }

    public ProfileSummaryDto summary(Long userId) {
        AlumniProfile p = findProfile(userId);
        String headline = (p.getDesignation() != null ? p.getDesignation() : "Alumnus")
                + (p.getOrganization() != null ? " at " + p.getOrganization() : "")
                + (p.getExperienceYears() != null ? " • " + p.getExperienceYears() + " yrs" : "");
        return new ProfileSummaryDto(p.getId(), p.getName(), "ALUMNI", headline);
    }

    public long count() {
        return profileRepository.count();
    }

    private AlumniProfile findProfile(Long userId) {
        return profileRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alumni profile not found"));
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
