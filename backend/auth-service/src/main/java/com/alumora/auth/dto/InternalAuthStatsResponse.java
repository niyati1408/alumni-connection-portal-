package com.alumora.auth.dto;

import java.util.List;

/** Internal service-to-service snapshot of active user counts and active alumni IDs (no PII). */
public record InternalAuthStatsResponse(
        long activeStudents,
        long totalAlumni,
        List<Long> activeAlumniUserIds
) {
}
