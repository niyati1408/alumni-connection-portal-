package com.alumora.event.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "event_registrations", uniqueConstraints = {
        @UniqueConstraint(name = "uq_registration_event_user", columnNames = {"event_id", "user_id"})
}, indexes = {
        @Index(name = "idx_registrations_event", columnList = "event_id"),
        @Index(name = "idx_registrations_user", columnList = "user_id")
})
public class EventRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "event_id")
    private Long eventId;

    @Column(nullable = false, name = "user_id")
    private Long userId;

    @Column(nullable = false, name = "user_full_name")
    private String userFullName;

    @Column(nullable = false, name = "registered_at")
    private Instant registeredAt;

    @Column(nullable = false, name = "attended")
    private boolean attended = false;

    @Column(name = "reminder_sent_at")
    private Instant reminderSentAt;

    @PrePersist
    void onCreate() { this.registeredAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserFullName() { return userFullName; }
    public void setUserFullName(String userFullName) { this.userFullName = userFullName; }
    public Instant getRegisteredAt() { return registeredAt; }
    public boolean isAttended() { return attended; }
    public void setAttended(boolean attended) { this.attended = attended; }
    public Instant getReminderSentAt() { return reminderSentAt; }
    public void setReminderSentAt(Instant reminderSentAt) { this.reminderSentAt = reminderSentAt; }
}
