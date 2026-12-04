package com.alumora.chat.repository;

import com.alumora.chat.entity.Conversation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    Optional<Conversation> findByUserAIdAndUserBId(Long userAId, Long userBId);

    @Query("select c from Conversation c where c.userAId = :userId or c.userBId = :userId order by c.lastMessageAt desc nulls last, c.createdAt desc")
    Page<Conversation> findAllForUser(@Param("userId") Long userId, Pageable pageable);

    @Query("select c from Conversation c where c.id = :id and (c.userAId = :userId or c.userBId = :userId)")
    Optional<Conversation> findByIdForParticipant(@Param("id") Long id, @Param("userId") Long userId);
}
