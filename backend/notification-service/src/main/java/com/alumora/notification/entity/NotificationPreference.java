package com.alumora.notification.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "notification_preferences", uniqueConstraints = {
        @UniqueConstraint(name = "uq_notification_preferences_user", columnNames = "user_id")
})
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "user_id")
    private Long userId;

    @Column(nullable = false, name = "email_connection_updates")
    private boolean emailConnectionUpdates = true;

    @Column(nullable = false, name = "email_event_reminders")
    private boolean emailEventReminders = true;

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public boolean isEmailConnectionUpdates() { return emailConnectionUpdates; }
    public void setEmailConnectionUpdates(boolean emailConnectionUpdates) { this.emailConnectionUpdates = emailConnectionUpdates; }
    public boolean isEmailEventReminders() { return emailEventReminders; }
    public void setEmailEventReminders(boolean emailEventReminders) { this.emailEventReminders = emailEventReminders; }
}
