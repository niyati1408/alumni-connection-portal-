package com.alumora.alumni.service;

import com.alumora.alumni.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AlumniProfileService {
    void createInitialProfile(CreateProfileRequest request);
    AlumniProfileResponse getByUserId(Long userId);
    AlumniProfileResponse updateOwnProfile(Long userId, UpdateAlumniProfileRequest request);
    AchievementResponse addAchievement(Long userId, AchievementRequest request);
    void removeAchievement(Long userId, Long achievementId);
    AlumniProfileResponse verify(Long userId, Long adminUserId);
    Page<AlumniDirectorySummary> searchDirectory(String department, Integer batchYear, String company, String skill, String query, boolean verifiedOnly, Pageable pageable);
    Page<AlumniDirectorySummary> listUnverified(Pageable pageable);
    long countVerifiedMentors(List<Long> activeAlumniUserIds);
}
