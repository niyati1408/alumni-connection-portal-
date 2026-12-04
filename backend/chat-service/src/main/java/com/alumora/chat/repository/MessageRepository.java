package com.alumora.chat.repository;

import com.alumora.chat.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

public interface MessageRepository extends JpaRepository<Message, Long> {

    Page<Message> findByConversationIdOrderBySentAtDesc(Long conversationId, Pageable pageable);

    long countByConversationIdAndSenderIdNotAndReadAtIsNull(Long conversationId, Long senderId);

    @Modifying
    @Query("update Message m set m.readAt = :now where m.conversationId = :conversationId and m.senderId <> :readerId and m.readAt is null")
    int markConversationRead(@Param("conversationId") Long conversationId, @Param("readerId") Long readerId, @Param("now") Instant now);
}
