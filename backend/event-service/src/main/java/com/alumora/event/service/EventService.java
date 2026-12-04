package com.alumora.event.service;

import com.alumora.event.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface EventService {
    EventResponse createEvent(Long userId, String userFullName, CreateEventRequest request);
    EventResponse updateEvent(Long eventId, Long requesterId, String requesterRole, UpdateEventRequest request);
    void cancelEvent(Long eventId, Long requesterId, String requesterRole);
    EventResponse getEvent(Long eventId, Long viewerId);
    Page<EventResponse> listEvents(String when, Long viewerId, Pageable pageable);

    RegistrationResponse register(Long eventId, Long userId, String userFullName);
    void cancelRegistration(Long eventId, Long userId);
    Page<EventResponse> listMyRegistrations(Long userId, Pageable pageable);
    Page<RegistrationResponse> listAttendees(Long eventId, Long requesterId, String requesterRole, Pageable pageable);
    long countPublishedEvents();
}
