package com.alumora.event.repository;

import com.alumora.event.entity.Event;
import com.alumora.event.entity.EventStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface EventRepository extends JpaRepository<Event, Long> {
    Page<Event> findByStatusAndDateTimeAfterOrderByDateTimeAsc(EventStatus status, Instant after, Pageable pageable);
    Page<Event> findByStatusAndDateTimeBeforeOrderByDateTimeDesc(EventStatus status, Instant before, Pageable pageable);
    Page<Event> findByStatusOrderByDateTimeAsc(EventStatus status, Pageable pageable);
    long countByStatus(EventStatus status);
}
