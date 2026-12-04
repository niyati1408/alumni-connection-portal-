package com.alumora.alumni.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "alumni_achievements")
public class AlumniAchievement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alumni_profile_id", nullable = false)
    private AlumniProfile alumniProfile;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column
    private Integer year;

    public Long getId() { return id; }
    public AlumniProfile getAlumniProfile() { return alumniProfile; }
    public void setAlumniProfile(AlumniProfile alumniProfile) { this.alumniProfile = alumniProfile; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }
}
