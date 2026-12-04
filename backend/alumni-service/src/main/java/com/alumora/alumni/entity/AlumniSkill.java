package com.alumora.alumni.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "alumni_skills", indexes = {
        @Index(name = "idx_alumni_skills_name", columnList = "skill_name")
})
public class AlumniSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alumni_profile_id", nullable = false)
    private AlumniProfile alumniProfile;

    @Column(nullable = false, name = "skill_name", length = 100)
    private String skillName;

    public Long getId() { return id; }
    public AlumniProfile getAlumniProfile() { return alumniProfile; }
    public void setAlumniProfile(AlumniProfile alumniProfile) { this.alumniProfile = alumniProfile; }
    public String getSkillName() { return skillName; }
    public void setSkillName(String skillName) { this.skillName = skillName; }
}
