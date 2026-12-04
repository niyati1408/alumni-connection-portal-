package com.alumora.event.controller;

import com.alumora.event.dto.*;
import com.alumora.event.security.AuthenticatedUser;
import com.alumora.event.service.EventService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    // Alumni "create or join alumni events"; students only register (Section 2).
    @PostMapping
    @PreAuthorize("hasRole('ALUMNI') or hasRole('ADMIN')")
    public ResponseEntity<EventResponse> createEvent(Authentication auth, @Valid @RequestBody CreateEventRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = eventService.createEvent(me.userId(), me.fullName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{eventId}")
    public ResponseEntity<EventResponse> updateEvent(Authentication auth, @PathVariable Long eventId, @Valid @RequestBody UpdateEventRequest request) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(eventService.updateEvent(eventId, me.userId(), me.role(), request));
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<Void> cancelEvent(Authentication auth, @PathVariable Long eventId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        eventService.cancelEvent(eventId, me.userId(), me.role());
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<Page<EventResponse>> listEvents(
            Authentication auth, @RequestParam(defaultValue = "upcoming") String when, @PageableDefault(size = 12) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(eventService.listEvents(when, me.userId(), pageable));
    }

    @GetMapping("/mine")
    public ResponseEntity<Page<EventResponse>> listMyRegistrations(Authentication auth, @PageableDefault(size = 12) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(eventService.listMyRegistrations(me.userId(), pageable));
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<EventResponse> getEvent(Authentication auth, @PathVariable Long eventId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(eventService.getEvent(eventId, me.userId()));
    }

    @PostMapping("/{eventId}/register")
    public ResponseEntity<RegistrationResponse> register(Authentication auth, @PathVariable Long eventId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        var response = eventService.register(eventId, me.userId(), me.fullName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{eventId}/register")
    public ResponseEntity<Void> cancelRegistration(Authentication auth, @PathVariable Long eventId) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        eventService.cancelRegistration(eventId, me.userId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{eventId}/registrations")
    public ResponseEntity<Page<RegistrationResponse>> listAttendees(
            Authentication auth, @PathVariable Long eventId, @PageableDefault(size = 50) Pageable pageable) {
        AuthenticatedUser me = (AuthenticatedUser) auth.getDetails();
        return ResponseEntity.ok(eventService.listAttendees(eventId, me.userId(), me.role(), pageable));
    }
}
