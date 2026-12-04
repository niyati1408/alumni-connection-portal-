package com.alumora.admin.dto.external;

import java.util.List;

/** Mirrors alumni-service's AlumniDirectorySummary. */
public record AlumniDirectoryView(
        Long userId, String fullName, String company, String designation, String department,
        Integer batchYear, String avatarUrl, boolean verified, List<String> skills
) {
}
