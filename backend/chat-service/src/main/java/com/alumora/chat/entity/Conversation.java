package com.alumora.chat.entity;

import jakarta.persistence.*;

import java.time.Instant;

/**
 * userAId is always the smaller of the two participant IDs — canonical
 * ordering so a lookup for "the conversation between X and Y" doesn't have
 * to check both orderings, and a unique constraint can prevent duplicates.
 */
@Entity
@Table(name = "conversations", uniqueConstraints = {
        @UniqueConstraint(name = "uq_conversation_pair", columnNames = {"user_a_id", "user_b_id"})
}, indexes = {
        @Index(name = "idx_conversations_user_a", columnList = "user_a_id"),
        @Index(name = "idx_conversations_user_b", columnList = "user_b_id")
})
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "user_a_id")
    private Long userAId;

    @Column(nullable = false, length = 20, name = "user_a_role")
    private String userARole;

    @Column(nullable = false, name = "user_b_id")
    private Long userBId;

    @Column(nullable = false, length = 20, name = "user_b_role")
    private String userBRole;

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @Column(name = "last_message_at")
    private Instant lastMessageAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long otherParty(Long userId) {
        return userAId.equals(userId) ? userBId : userAId;
    }

    public String otherPartyRole(Long userId) {
        return userAId.equals(userId) ? userBRole : userARole;
    }

    public Long getId() { return id; }
    public Long getUserAId() { return userAId; }
    public void setUserAId(Long userAId) { this.userAId = userAId; }
    public String getUserARole() { return userARole; }
    public void setUserARole(String userARole) { this.userARole = userARole; }
    public Long getUserBId() { return userBId; }
    public void setUserBId(Long userBId) { this.userBId = userBId; }
    public String getUserBRole() { return userBRole; }
    public void setUserBRole(String userBRole) { this.userBRole = userBRole; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getLastMessageAt() { return lastMessageAt; }
    public void setLastMessageAt(Instant lastMessageAt) { this.lastMessageAt = lastMessageAt; }
}
