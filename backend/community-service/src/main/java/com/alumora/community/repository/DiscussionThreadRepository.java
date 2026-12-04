package com.alumora.community.repository;

import com.alumora.community.entity.DiscussionThread;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DiscussionThreadRepository extends JpaRepository<DiscussionThread, Long> {
    Page<DiscussionThread> findByDeletedFalseOrderByCreatedAtDesc(Pageable pageable);
    Page<DiscussionThread> findByDeletedFalseAndCategoryOrderByCreatedAtDesc(String category, Pageable pageable);
}
