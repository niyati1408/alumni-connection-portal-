package com.alumora.connection.repository;

import com.alumora.connection.entity.Connection;
import com.alumora.connection.entity.ConnectionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConnectionRepository extends JpaRepository<Connection, Long> {

    @Query("select c from Connection c where c.status in :statuses and " +
            "((c.requesterId = :userA and c.receiverId = :userB) or (c.requesterId = :userB and c.receiverId = :userA))")
    List<Connection> findBetween(@Param("userA") Long userA, @Param("userB") Long userB, @Param("statuses") List<ConnectionStatus> statuses);

    Page<Connection> findByReceiverIdAndStatus(Long receiverId, ConnectionStatus status, Pageable pageable);

    Page<Connection> findByRequesterIdAndStatus(Long requesterId, ConnectionStatus status, Pageable pageable);

    @Query("select c from Connection c where c.status = :status and (c.requesterId = :userId or c.receiverId = :userId)")
    Page<Connection> findAllAcceptedForUser(@Param("userId") Long userId, @Param("status") ConnectionStatus status, Pageable pageable);

    Optional<Connection> findByIdAndRequesterId(Long id, Long requesterId);

    Optional<Connection> findByIdAndReceiverId(Long id, Long receiverId);
}
