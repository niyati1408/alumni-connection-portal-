package com.alumora.alumni.repository;

import com.alumora.alumni.entity.AlumniProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AlumniProfileRepository extends JpaRepository<AlumniProfile, Long> {

    @Query("""
            SELECT a FROM AlumniProfile a
            WHERE (:name IS NULL OR LOWER(a.name) LIKE LOWER(CONCAT('%', :name, '%')))
              AND (:company IS NULL OR LOWER(a.organization) LIKE LOWER(CONCAT('%', :company, '%')))
              AND (:department IS NULL OR LOWER(a.department) LIKE LOWER(CONCAT('%', :department, '%')))
              AND (:batch IS NULL OR a.batch = :batch)
              AND (:skill IS NULL OR LOWER(a.skills) LIKE LOWER(CONCAT('%', :skill, '%')))
            ORDER BY a.name ASC
            """)
    List<AlumniProfile> search(@Param("name") String name,
                               @Param("company") String company,
                               @Param("department") String department,
                               @Param("batch") Integer batch,
                               @Param("skill") String skill);
}
