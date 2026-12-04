package com.alumora.admin.dto;

/** Live homepage statistics aggregated via COUNT queries from the owning services. */
public record PublicStatisticsResponse(
        long totalAlumni,
        long activeStudents,
        long totalMentors,
        long totalEvents
) {
}
