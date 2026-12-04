package com.alumora.event.service;

import com.alumora.event.dto.*;
import com.alumora.event.entity.Event;
import com.alumora.event.entity.EventRegistration;
import com.alumora.event.entity.EventStatus;
import com.alumora.event.exception.*;
import com.alumora.event.repository.EventRegistrationRepository;
import com.alumora.event.repository.EventRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;

    public EventServiceImpl(EventRepository eventRepository, EventRegistrationRepository registrationRepository) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
    }

    @Override
    @Transactional
    public EventResponse createEvent(Long userId, String userFullName, CreateEventRequest request) {
        Event event = new Event();
        event.setTitle(request.title());
        event.setDescription(request.description());
        event.setDateTime(request.dateTime());
        event.setLocation(request.location());
        event.setOnline(request.online());
        event.setCapacity(request.capacity());
        event.setCreatedByUserId(userId);
        event.setCreatedByFullName(userFullName);
        event.setStatus(EventStatus.PUBLISHED);
        event = eventRepository.save(event);
        return toResponse(event, userId);
    }

    @Override
    @Transactional
    public EventResponse updateEvent(Long eventId, Long requesterId, String requesterRole, UpdateEventRequest request) {
        Event event = findOrThrow(eventId);
        requireOrganizer(event, requesterId, requesterRole);

        event.setTitle(request.title());
        event.setDescription(request.description());
        event.setDateTime(request.dateTime());
        event.setLocation(request.location());
        event.setOnline(request.online());
        event.setCapacity(request.capacity());
        return toResponse(eventRepository.save(event), requesterId);
    }

    @Override
    @Transactional
    public void cancelEvent(Long eventId, Long requesterId, String requesterRole) {
        Event event = findOrThrow(eventId);
        requireOrganizer(event, requesterId, requesterRole);
        event.setStatus(EventStatus.CANCELLED);
        eventRepository.save(event);
    }

    @Override
    public EventResponse getEvent(Long eventId, Long viewerId) {
        return toResponse(findOrThrow(eventId), viewerId);
    }

    @Override
    public Page<EventResponse> listEvents(String when, Long viewerId, Pageable pageable) {
        Instant now = Instant.now();
        Page<Event> page = "past".equalsIgnoreCase(when)
                ? eventRepository.findByStatusAndDateTimeBeforeOrderByDateTimeDesc(EventStatus.PUBLISHED, now, pageable)
                : eventRepository.findByStatusAndDateTimeAfterOrderByDateTimeAsc(EventStatus.PUBLISHED, now, pageable);
        return page.map(e -> toResponse(e, viewerId));
    }

    @Override
    @Transactional
    public RegistrationResponse register(Long eventId, Long userId, String userFullName) {
        Event event = findOrThrow(eventId);
        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new EventNotFoundException("This event is not open for registration");
        }
        if (registrationRepository.findByEventIdAndUserId(eventId, userId).isPresent()) {
            throw new AlreadyRegisteredException("You're already registered for this event");
        }
        if (event.getCapacity() != null && registrationRepository.countByEventId(eventId) >= event.getCapacity()) {
            throw new EventFullException("This event is at capacity");
        }

        EventRegistration registration = new EventRegistration();
        registration.setEventId(eventId);
        registration.setUserId(userId);
        registration.setUserFullName(userFullName);
        return RegistrationResponse.from(registrationRepository.save(registration));
    }

    @Override
    @Transactional
    public void cancelRegistration(Long eventId, Long userId) {
        registrationRepository.deleteByEventIdAndUserId(eventId, userId);
    }

    @Override
    public Page<EventResponse> listMyRegistrations(Long userId, Pageable pageable) {
        Page<EventRegistration> registrations = registrationRepository.findByUserIdOrderByRegisteredAtDesc(userId, pageable);
        List<EventResponse> content = registrations.getContent().stream()
                .map(r -> toResponse(findOrThrow(r.getEventId()), userId))
                .toList();
        return new PageImpl<>(content, pageable, registrations.getTotalElements());
    }

    @Override
    public Page<RegistrationResponse> listAttendees(Long eventId, Long requesterId, String requesterRole, Pageable pageable) {
        Event event = findOrThrow(eventId);
        requireOrganizer(event, requesterId, requesterRole);
        return registrationRepository.findByEventIdOrderByRegisteredAtAsc(eventId, pageable).map(RegistrationResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public long countPublishedEvents() {
        return eventRepository.countByStatus(EventStatus.PUBLISHED);
    }

    private EventResponse toResponse(Event event, Long viewerId) {
        long registeredCount = registrationRepository.countByEventId(event.getId());
        boolean registeredByMe = registrationRepository.findByEventIdAndUserId(event.getId(), viewerId).isPresent();
        return EventResponse.from(event, registeredCount, registeredByMe);
    }

    private void requireOrganizer(Event event, Long requesterId, String requesterRole) {
        if (!event.getCreatedByUserId().equals(requesterId) && !"ADMIN".equals(requesterRole)) {
            throw new NotOrganizerException("Only the event organizer or an admin can do that");
        }
    }

    private Event findOrThrow(Long eventId) {
        return eventRepository.findById(eventId).orElseThrow(() -> new EventNotFoundException("Event not found"));
    }
}
