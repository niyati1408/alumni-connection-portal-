package com.alumora.student.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Student profile. The primary key equals the user id created by the
 * auth-service, so a profile is one-to-one with an auth user.
 */
@Entity
@Table(name = "student_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentProfile {

    @Id
    private Long id;                    // = auth user id

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 120)
    private String email;

    @Column(length = 80)
    private String department;          // e.g. Computer Science

    @Column
    private Integer batch;              // graduation year, e.g. 2026

    @Column(length = 500)
    private String skills;              // comma separated, e.g. "Java, Spring Boot"

    @Column(length = 1000)
    private String bio;

    @Column(length = 255)
    private String resumeUrl;

    @Column(length = 500)
    private String careerInterests;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
