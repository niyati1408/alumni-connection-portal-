package com.alumora.alumni.service;

import com.alumora.alumni.dto.*;
import com.alumora.alumni.entity.AlumniAchievement;
import com.alumora.alumni.entity.AlumniProfile;
import com.alumora.alumni.exception.AchievementNotFoundException;
import com.alumora.alumni.exception.ProfileNotFoundException;
import com.alumora.alumni.repository.AlumniProfileRepository;
import com.alumora.alumni.repository.AlumniProfileSpecifications;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class AlumniProfileServiceImpl implements AlumniProfileService {

    private final AlumniProfileRepository alumniProfileRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public AlumniProfileServiceImpl(AlumniProfileRepository alumniProfileRepository) {
        this.alumniProfileRepository = alumniProfileRepository;
    }

    @Override
    @Transactional
    public void createInitialProfile(CreateProfileRequest request) {
        if (alumniProfileRepository.existsByUserId(request.userId())) {
            return; // idempotent — Auth Service may retry this call
        }
        AlumniProfile profile = new AlumniProfile();
        profile.setUserId(request.userId());
        profile.setFullName(request.fullName());
        alumniProfileRepository.save(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public AlumniProfileResponse getByUserId(Long userId) {
        return AlumniProfileResponse.from(findByUserIdOrThrow(userId));
    }

    @Override
    @Transactional
    public AlumniProfileResponse updateOwnProfile(Long userId, UpdateAlumniProfileRequest request) {
        // Self-heals the case where Auth Service's best-effort initial-profile Feign call
        // failed (e.g. this service wasn't registered in Eureka yet at registration time —
        // routine on a cold start, not just a theoretical failure mode). Without this, a user
        // caught by that timing window would 404 forever and could never complete onboarding.
        AlumniProfile profile = alumniProfileRepository.findByUserId(userId).orElseGet(() -> {
            AlumniProfile created = new AlumniProfile();
            created.setUserId(userId);
            return created;
        });
        profile.setFullName(request.fullName());
        profile.setCompany(request.company());
        profile.setDesignation(request.designation());
        profile.setDepartment(request.department());
        profile.setBatchYear(request.batchYear());
        profile.setExperienceYears(request.experienceYears());
        profile.setBio(request.bio());
        profile.setAvatarUrl(request.avatarUrl());
        profile.replaceSkills(request.skills());
        // Monotonic: once completed, a later edit that omits the flag must never un-complete it.
        profile.setProfileCompleted(profile.isProfileCompleted() || request.profileCompleted());
        return AlumniProfileResponse.from(alumniProfileRepository.save(profile));
    }

    @Override
    @Transactional
    public AchievementResponse addAchievement(Long userId, AchievementRequest request) {
        AlumniProfile profile = findByUserIdOrThrow(userId);
        AlumniAchievement achievement = new AlumniAchievement();
        achievement.setAlumniProfile(profile);
        achievement.setTitle(request.title());
        achievement.setDescription(request.description());
        achievement.setYear(request.year());
        profile.getAchievements().add(achievement);
        // entityManager.persist(), not repository.save(): profile is already a managed entity here
        // (loaded in this same transaction), so save() calls JPA merge() underneath. Per the JPA spec,
        // merge-cascading a *new* child entity creates a separate managed copy rather than attaching
        // the original object — so our `achievement` reference never received its generated id, even
        // though the row was inserted correctly. Persisting the new child directly avoids the copy and
        // sets the IDENTITY-generated id straight onto this instance. Found by inspecting the actual
        // response body (id: null) after the request, not by reading the code.
        entityManager.persist(achievement);
        return AchievementResponse.from(achievement);
    }

    @Override
    @Transactional
    public void removeAchievement(Long userId, Long achievementId) {
        AlumniProfile profile = findByUserIdOrThrow(userId);
        boolean removed = profile.getAchievements().removeIf(a -> a.getId().equals(achievementId));
        if (!removed) {
            throw new AchievementNotFoundException("Achievement not found on this profile");
        }
        alumniProfileRepository.save(profile);
    }

    @Override
    @Transactional
    public AlumniProfileResponse verify(Long userId, Long adminUserId) {
        AlumniProfile profile = findByUserIdOrThrow(userId);
        profile.setVerified(true);
        profile.setVerifiedAt(Instant.now());
        profile.setVerifiedByAdminId(adminUserId);
        return AlumniProfileResponse.from(alumniProfileRepository.save(profile));
    }

    @Override
    public Page<AlumniDirectorySummary> searchDirectory(String department, Integer batchYear, String company, String skill, String query, boolean verifiedOnly, Pageable pageable) {
        Specification<AlumniProfile> spec = Specification.allOf(
                AlumniProfileSpecifications.department(department),
                AlumniProfileSpecifications.batchYear(batchYear),
                AlumniProfileSpecifications.company(company),
                AlumniProfileSpecifications.skill(skill),
                AlumniProfileSpecifications.nameContains(query),
                verifiedOnly ? AlumniProfileSpecifications.verifiedOnly() : null
        );
        return alumniProfileRepository.findAll(spec, pageable).map(AlumniDirectorySummary::from);
    }

    @Override
    public Page<AlumniDirectorySummary> listUnverified(Pageable pageable) {
        return alumniProfileRepository.findByVerifiedFalse(pageable).map(AlumniDirectorySummary::from);
    }

    @Override
    @Transactional(readOnly = true)
    public long countVerifiedMentors(List<Long> activeAlumniUserIds) {
        if (activeAlumniUserIds == null || activeAlumniUserIds.isEmpty()) {
            return 0L;
        }
        return alumniProfileRepository.countByVerifiedTrueAndUserIdIn(activeAlumniUserIds);
    }

    private AlumniProfile findByUserIdOrThrow(Long userId) {
        return alumniProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ProfileNotFoundException("No alumni profile found for this user"));
    }
}
