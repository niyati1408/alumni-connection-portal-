package com.alumora.admin.dto;

/** Every field here is a live totalElements count from the owning service — never a cached or invented number. */
public record AnalyticsResponse(
        long totalUsers,
        long totalStudents,
        long totalAlumni,
        long verifiedAlumni,
        long pendingVerifications,
        long totalPosts,
        long totalDiscussionThreads,
        long upcomingEvents
) {
}
