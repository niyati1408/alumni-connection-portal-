package com.alumora.connection.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "connections", indexes = {
        @Index(name = "idx_connections_requester", columnList = "requester_id"),
        @Index(name = "idx_connections_receiver", columnList = "receiver_id")
})
public class Connection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "requester_id")
    private Long requesterId;

    // Snapshotted at request time — lets the frontend know which profile service to
    // query for display info without an extra cross-service role lookup.
    @Column(nullable = false, length = 20, name = "requester_role")
    private String requesterRole;

    @Column(nullable = false, name = "receiver_id")
    private Long receiverId;

    @Column(nullable = false, length = 20, name = "receiver_role")
    private String receiverRole;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ConnectionStatus status;

    @Column(length = 500)
    private String message;

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @Column(name = "responded_at")
    private Instant respondedAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getRequesterId() { return requesterId; }
    public void setRequesterId(Long requesterId) { this.requesterId = requesterId; }
    public String getRequesterRole() { return requesterRole; }
    public void setRequesterRole(String requesterRole) { this.requesterRole = requesterRole; }
    public Long getReceiverId() { return receiverId; }
    public void setReceiverId(Long receiverId) { this.receiverId = receiverId; }
    public String getReceiverRole() { return receiverRole; }
    public void setReceiverRole(String receiverRole) { this.receiverRole = receiverRole; }
    public ConnectionStatus getStatus() { return status; }
    public void setStatus(ConnectionStatus status) { this.status = status; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getRespondedAt() { return respondedAt; }
    public void setRespondedAt(Instant respondedAt) { this.respondedAt = respondedAt; }
}
