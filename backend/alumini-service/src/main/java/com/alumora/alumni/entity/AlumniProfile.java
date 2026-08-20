package com.alumora.alumni.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Professional profile of an alumnus. Primary key = auth user id.
 */
@Entity
@Table(name = "alumni_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlumniProfile {

    @Id
    private Long id;                    // = auth user id

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 120)
    private String email;

    @Column(length = 80)
    private String department;          // college department

    @Column
    private Integer batch;              // graduation year

    @Column(length = 120)
    private String organization;        // current company

    @Column(length = 120)
    private String designation;         // current role

    @Column
    private Integer experienceYears;

    @Column(length = 500)
    private String skills;

    @Column(length = 2000)
    private String achievements;

    @Column(length = 3000)
    private String careerJourney;

    @Column(length = 2000)
    private String companyInsights;     // work culture & insights

    @Column(length = 255)
    private String linkedinUrl;

    @Column(nullable = false)
    private boolean referralAvailable;  // willing to refer students

    @Column(nullable = false)
    private boolean mentoringAvailable; // willing to mentor students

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
