package com.alumora.alumni.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "alumni_profiles", indexes = {
        @Index(name = "idx_alumni_profiles_user_id", columnList = "user_id", unique = true),
        @Index(name = "idx_alumni_profiles_department", columnList = "department"),
        @Index(name = "idx_alumni_profiles_batch_year", columnList = "batch_year"),
        @Index(name = "idx_alumni_profiles_company", columnList = "company")
})
public class AlumniProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, name = "user_id")
    private Long userId;

    @Column(nullable = false, name = "full_name")
    private String fullName;

    @Column(length = 150)
    private String company;

    @Column(length = 150)
    private String designation;

    @Column(length = 150)
    private String department;

    @Column(name = "batch_year")
    private Integer batchYear;

    @Column(name = "experience_years")
    private Integer experienceYears;

    @Column(length = 2000)
    private String bio;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Column(nullable = false, name = "is_verified")
    private boolean verified = false;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "verified_by_admin_id")
    private Long verifiedByAdminId;

    @Column(nullable = false, name = "profile_completed")
    private boolean profileCompleted = false;

    @OneToMany(mappedBy = "alumniProfile", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<AlumniSkill> skills = new ArrayList<>();

    @OneToMany(mappedBy = "alumniProfile", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<AlumniAchievement> achievements = new ArrayList<>();

    @Column(nullable = false, name = "created_at")
    private Instant createdAt;

    @Column(nullable = false, name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public void replaceSkills(List<String> skillNames) {
        this.skills.clear();
        if (skillNames != null) {
            skillNames.stream()
                    .filter(s -> s != null && !s.isBlank())
                    .map(String::trim)
                    .distinct()
                    .forEach(name -> {
                        AlumniSkill skill = new AlumniSkill();
                        skill.setSkillName(name);
                        skill.setAlumniProfile(this);
                        this.skills.add(skill);
                    });
        }
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public Integer getBatchYear() { return batchYear; }
    public void setBatchYear(Integer batchYear) { this.batchYear = batchYear; }
    public Integer getExperienceYears() { return experienceYears; }
    public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }
    public Instant getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
    public Long getVerifiedByAdminId() { return verifiedByAdminId; }
    public void setVerifiedByAdminId(Long verifiedByAdminId) { this.verifiedByAdminId = verifiedByAdminId; }
    public boolean isProfileCompleted() { return profileCompleted; }
    public void setProfileCompleted(boolean profileCompleted) { this.profileCompleted = profileCompleted; }
    public List<AlumniSkill> getSkills() { return skills; }
    public List<AlumniAchievement> getAchievements() { return achievements; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
