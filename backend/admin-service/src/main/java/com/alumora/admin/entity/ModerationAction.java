package com.alumora.admin.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "moderation_actions", indexes = {
        @Index(name = "idx_moderation_actions_created_at", columnList = "created_at")
})
public class ModerationAction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "moderator_id")
    private Long moderatorId;

    @Column(nullable = false, name = "moderator_full_name")
    private String moderatorFullName;

    @Column(nullable = false, length = 50, name = "target_type")
    private String targetType;

    @Column(nullable = false, name = "target_id")
    private String targetId;

    @Column(nullable = false, length = 50)
    private String action;

    @Column(length = 500)
    private String reason;

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @PrePersist
    void onCreate() { this.createdAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getModeratorId() { return moderatorId; }
    public void setModeratorId(Long moderatorId) { this.moderatorId = moderatorId; }
    public String getModeratorFullName() { return moderatorFullName; }
    public void setModeratorFullName(String moderatorFullName) { this.moderatorFullName = moderatorFullName; }
    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }
    public String getTargetId() { return targetId; }
    public void setTargetId(String targetId) { this.targetId = targetId; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Instant getCreatedAt() { return createdAt; }
}
