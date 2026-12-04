package com.alumora.alumni.repository;

import com.alumora.alumni.entity.AlumniProfile;
import com.alumora.alumni.entity.AlumniSkill;
import jakarta.persistence.criteria.Join;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/**
 * Backs the public Alumni Directory — the actual feature students use to
 * search alumni by department, batch year, company, or skills (Section 2).
 */
public final class AlumniProfileSpecifications {

    private AlumniProfileSpecifications() {}

    public static Specification<AlumniProfile> department(String department) {
        return (root, query, cb) -> StringUtils.hasText(department)
                ? cb.equal(cb.lower(root.get("department")), department.toLowerCase())
                : null;
    }

    public static Specification<AlumniProfile> batchYear(Integer batchYear) {
        return (root, query, cb) -> batchYear != null
                ? cb.equal(root.get("batchYear"), batchYear)
                : null;
    }

    public static Specification<AlumniProfile> company(String company) {
        return (root, query, cb) -> StringUtils.hasText(company)
                ? cb.like(cb.lower(root.get("company")), "%" + company.toLowerCase() + "%")
                : null;
    }

    public static Specification<AlumniProfile> skill(String skillName) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(skillName)) {
                return null;
            }
            query.distinct(true);
            Join<AlumniProfile, AlumniSkill> skillJoin = root.join("skills");
            return cb.equal(cb.lower(skillJoin.get("skillName")), skillName.toLowerCase());
        };
    }

    public static Specification<AlumniProfile> nameContains(String query) {
        return (root, cq, cb) -> StringUtils.hasText(query)
                ? cb.like(cb.lower(root.get("fullName")), "%" + query.toLowerCase() + "%")
                : null;
    }

    public static Specification<AlumniProfile> verifiedOnly() {
        return (root, query, cb) -> cb.isTrue(root.get("verified"));
    }
}
