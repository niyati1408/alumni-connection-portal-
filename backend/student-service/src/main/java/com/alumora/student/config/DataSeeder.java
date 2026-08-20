package com.alumora.student.config;

import com.alumora.student.entity.StudentProfile;
import com.alumora.student.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Seed profiles matching the users created by the auth-service (ids 2, 5, 6). */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final StudentProfileRepository profileRepository;

    @Override
    public void run(String... args) {
        if (profileRepository.count() > 0) return;

        profileRepository.save(StudentProfile.builder()
                .id(2L).name("Aarav Sharma").email("aarav@alumora.com")
                .department("Computer Science").batch(2026)
                .skills("Java, Spring Boot, MySQL, Data Structures")
                .bio("Final year CSE student passionate about backend engineering.")
                .careerInterests("Backend Development, System Design, SDE roles")
                .build());
        profileRepository.save(StudentProfile.builder()
                .id(5L).name("Sneha Patil").email("sneha@alumora.com")
                .department("Information Technology").batch(2025)
                .skills("React, JavaScript, SQL, UI/UX")
                .bio("IT undergraduate interested in frontend and product roles.")
                .careerInterests("Frontend Development, Product Management")
                .build());
        profileRepository.save(StudentProfile.builder()
                .id(6L).name("Vikram Singh").email("vikram@alumora.com")
                .department("Electronics & Communication").batch(2027)
                .skills("Python, Machine Learning, IoT")
                .bio("Pre-final year ECE student exploring data science.")
                .careerInterests("Data Science, ML Engineering")
                .build());
    }
}
