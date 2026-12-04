package com.alumora.event.dto;

import com.alumora.event.entity.Event;

import java.time.Instant;

public record EventResponse(
        Long id,
        String title,
        String description,
        Instant dateTime,
        String location,
        boolean online,
        Long createdByUserId,
        String createdByFullName,
        Integer capacity,
        long registeredCount,
        boolean registeredByMe,
        String status,
        Instant createdAt
) {
    public static EventResponse from(Event e, long registeredCount, boolean registeredByMe) {
        return new EventResponse(
                e.getId(), e.getTitle(), e.getDescription(), e.getDateTime(), e.getLocation(), e.isOnline(),
                e.getCreatedByUserId(), e.getCreatedByFullName(), e.getCapacity(), registeredCount, registeredByMe,
                e.getStatus().name(), e.getCreatedAt()
        );
    }
}
