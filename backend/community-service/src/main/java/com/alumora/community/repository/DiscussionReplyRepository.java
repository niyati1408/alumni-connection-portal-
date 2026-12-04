package com.alumora.community.repository;

import com.alumora.community.entity.DiscussionReply;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DiscussionReplyRepository extends JpaRepository<DiscussionReply, Long> {
    Page<DiscussionReply> findByThreadIdOrderByCreatedAtAsc(Long threadId, Pageable pageable);
    long countByThreadId(Long threadId);
}
