package com.alumora.alumni.repository;

import com.alumora.alumni.entity.AlumniProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Collection;
import java.util.Optional;

public interface AlumniProfileRepository extends JpaRepository<AlumniProfile, Long>, JpaSpecificationExecutor<AlumniProfile> {
    Optional<AlumniProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
    org.springframework.data.domain.Page<AlumniProfile> findByVerifiedFalse(org.springframework.data.domain.Pageable pageable);
    long countByVerifiedTrueAndUserIdIn(Collection<Long> userIds);
}
