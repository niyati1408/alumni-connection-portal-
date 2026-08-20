package com.alumora.alumni.config;

import com.alumora.alumni.entity.AlumniProfile;
import com.alumora.alumni.repository.AlumniProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Seed profiles matching the users created by the auth-service (ids 3, 4, 7). */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final AlumniProfileRepository profileRepository;

    @Override
    public void run(String... args) {
        if (profileRepository.count() > 0) return;

        profileRepository.save(AlumniProfile.builder()
                .id(3L).name("Rahul Mehta").email("rahul@alumora.com")
                .department("Computer Science").batch(2021)
                .organization("Google").designation("Software Engineer II").experienceYears(4)
                .skills("Java, Distributed Systems, Kubernetes, SQL")
                .achievements("Cleared Google interviews; mentored 12 students")
                .careerJourney("Joined as SDE-1 right after college, promoted to SDE-2 in 2 years.")
                .companyInsights("Strong engineering culture, focus on code quality and growth.")
                .linkedinUrl("https://linkedin.com/in/rahulmehta")
                .referralAvailable(true).mentoringAvailable(true)
                .build());
        profileRepository.save(AlumniProfile.builder()
                .id(4L).name("Priya Desai").email("priya@alumora.com")
                .department("Information Technology").batch(2019)
                .organization("TCS").designation("Technical Lead").experienceYears(6)
                .skills("React, Cloud, Azure, Team Leadership")
                .achievements("Led a 8-member frontend team; TCS Best Performer 2023")
                .careerJourney("Started as systems engineer, moved to frontend, now leading a product team.")
                .companyInsights("Great for early career learning; certifications are valued.")
                .linkedinUrl("https://linkedin.com/in/priyadesai")
                .referralAvailable(true).mentoringAvailable(true)
                .build());
        profileRepository.save(AlumniProfile.builder()
                .id(7L).name("Ananya Iyer").email("ananya@alumora.com")
                .department("Mechanical Engineering").batch(2020)
                .organization("L&T Technology Services").designation("Design Engineer").experienceYears(5)
                .skills("CAD, FEA, SolidWorks, Project Management")
                .achievements("Patent filed on lightweight bracket design (2024)")
                .careerJourney("Design engineer working on automotive components and simulations.")
                .companyInsights("Core engineering exposure with strong R&D focus.")
                .linkedinUrl("https://linkedin.com/in/ananyaiyer")
                .referralAvailable(false).mentoringAvailable(true)
                .build());
    }
}
