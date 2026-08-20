package com.alumora.student.repository;

import com.alumora.student.entity.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    @Query("""
            SELECT s FROM StudentProfile s
            WHERE (:name IS NULL OR LOWER(s.name) LIKE LOWER(CONCAT('%', :name, '%')))
              AND (:department IS NULL OR LOWER(s.department) LIKE LOWER(CONCAT('%', :department, '%')))
              AND (:batch IS NULL OR s.batch = :batch)
              AND (:skill IS NULL OR LOWER(s.skills) LIKE LOWER(CONCAT('%', :skill, '%')))
            ORDER BY s.name ASC
            """)
    List<StudentProfile> search(@Param("name") String name,
                                @Param("department") String department,
                                @Param("batch") Integer batch,
                                @Param("skill") String skill);
}
