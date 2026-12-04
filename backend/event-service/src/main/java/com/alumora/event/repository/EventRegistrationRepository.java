package com.alumora.event.repository;

import com.alumora.event.entity.EventRegistration;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    Optional<EventRegistration> findByEventIdAndUserId(Long eventId, Long userId);
    long countByEventId(Long eventId);
    Page<EventRegistration> findByEventIdOrderByRegisteredAtAsc(Long eventId, Pageable pageable);
    Page<EventRegistration> findByUserIdOrderByRegisteredAtDesc(Long userId, Pageable pageable);
    void deleteByEventIdAndUserId(Long eventId, Long userId);

    @Query("select r from EventRegistration r join Event e on e.id = r.eventId " +
            "where r.reminderSentAt is null and e.status = 'PUBLISHED' and e.dateTime between :now and :windowEnd")
    List<EventRegistration> findDueForReminder(@Param("now") Instant now, @Param("windowEnd") Instant windowEnd);
}
