package com.alumora.event.dto;

import com.alumora.event.entity.EventRegistration;

import java.time.Instant;

public record RegistrationResponse(Long id, Long eventId, Long userId, String userFullName, Instant registeredAt, boolean attended) {
    public static RegistrationResponse from(EventRegistration r) {
        return new RegistrationResponse(r.getId(), r.getEventId(), r.getUserId(), r.getUserFullName(), r.getRegisteredAt(), r.isAttended());
    }
}
