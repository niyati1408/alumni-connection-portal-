package com.alumora.student.repository;

import com.alumora.student.entity.StudentProfile;
import com.alumora.student.entity.StudentSkill;
import jakarta.persistence.criteria.Join;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/**
 * Admin-facing filters (department / batch year / skill / name). The public
 * student-facing directory search lives in Alumni Service instead — see
 * docs/architecture.md.
 */
public final class StudentProfileSpecifications {

    private StudentProfileSpecifications() {}

    public static Specification<StudentProfile> department(String department) {
        return (root, query, cb) -> StringUtils.hasText(department)
                ? cb.equal(cb.lower(root.get("department")), department.toLowerCase())
                : null;
    }

    public static Specification<StudentProfile> batchYear(Integer batchYear) {
        return (root, query, cb) -> batchYear != null
                ? cb.equal(root.get("batchYear"), batchYear)
                : null;
    }

    public static Specification<StudentProfile> skill(String skillName) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(skillName)) {
                return null;
            }
            query.distinct(true);
            Join<StudentProfile, StudentSkill> skillJoin = root.join("skills");
            return cb.equal(cb.lower(skillJoin.get("skillName")), skillName.toLowerCase());
        };
    }

    public static Specification<StudentProfile> nameContains(String query) {
        return (root, cq, cb) -> StringUtils.hasText(query)
                ? cb.like(cb.lower(root.get("fullName")), "%" + query.toLowerCase() + "%")
                : null;
    }
}
