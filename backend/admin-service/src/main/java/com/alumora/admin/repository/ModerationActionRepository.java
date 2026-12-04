package com.alumora.admin.repository;

import com.alumora.admin.entity.ModerationAction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ModerationActionRepository extends JpaRepository<ModerationAction, Long> {
    Page<ModerationAction> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
