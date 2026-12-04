package com.alumora.alumni.dto;

import com.alumora.alumni.entity.AlumniAchievement;

public record AchievementResponse(Long id, String title, String description, Integer year) {
    public static AchievementResponse from(AlumniAchievement a) {
        return new AchievementResponse(a.getId(), a.getTitle(), a.getDescription(), a.getYear());
    }
}
