package com.alumora.community.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "discussion_replies", indexes = {
        @Index(name = "idx_replies_thread", columnList = "thread_id")
})
public class DiscussionReply {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "thread_id")
    private Long threadId;

    @Column(nullable = false, name = "author_id")
    private Long authorId;

    @Column(nullable = false, name = "author_full_name")
    private String authorFullName;

    @Column(nullable = false, length = 3000)
    private String content;

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @PrePersist
    void onCreate() { this.createdAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getThreadId() { return threadId; }
    public void setThreadId(Long threadId) { this.threadId = threadId; }
    public Long getAuthorId() { return authorId; }
    public void setAuthorId(Long authorId) { this.authorId = authorId; }
    public String getAuthorFullName() { return authorFullName; }
    public void setAuthorFullName(String authorFullName) { this.authorFullName = authorFullName; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public Instant getCreatedAt() { return createdAt; }
}
