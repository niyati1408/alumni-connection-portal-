package com.alumora.student.service;

import com.alumora.student.dto.ProfileSummaryDto;
import com.alumora.student.dto.ProfileUpdateRequest;
import com.alumora.student.dto.StudentProfileDto;
import com.alumora.student.entity.StudentProfile;
import com.alumora.student.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentProfileRepository profileRepository;

    @Value("${alumora.upload-dir:./uploads}")
    private String uploadDir;

    @Transactional
    public StudentProfileDto upsertProfile(Long userId, ProfileUpdateRequest req) {
        StudentProfile profile = profileRepository.findById(userId).orElseGet(() ->
                StudentProfile.builder().id(userId).build());
        profile.setName(req.name().trim());
        profile.setEmail(req.email().toLowerCase().trim());
        profile.setDepartment(req.department());
        profile.setBatch(req.batch());
        profile.setSkills(req.skills());
        profile.setBio(req.bio());
        profile.setCareerInterests(req.careerInterests());
        return StudentProfileDto.from(profileRepository.save(profile));
    }

    public StudentProfileDto getProfile(Long userId) {
        return StudentProfileDto.from(findProfile(userId));
    }

    public List<StudentProfileDto> search(String name, String department, Integer batch, String skill) {
        return profileRepository.search(blankToNull(name), blankToNull(department), batch, blankToNull(skill))
                .stream().map(StudentProfileDto::from).toList();
    }

    @Transactional
    public StudentProfileDto uploadResume(Long userId, MultipartFile file) {
        StudentProfile profile = findProfile(userId);
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No file uploaded");
        }
        if (file.getOriginalFilename() == null || !file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF resumes are accepted");
        }
        try {
            Path resumesDir = Paths.get(uploadDir, "resumes").toAbsolutePath().normalize();
            Files.createDirectories(resumesDir);
            String filename = userId + "_" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";
            Files.copy(file.getInputStream(), resumesDir.resolve(filename));
            profile.setResumeUrl("/uploads/resumes/" + filename);
            return StudentProfileDto.from(profileRepository.save(profile));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not store resume: " + e.getMessage());
        }
    }

    public ProfileSummaryDto summary(Long userId) {
        StudentProfile p = findProfile(userId);
        String headline = (p.getDepartment() != null ? p.getDepartment() : "Student")
                + (p.getBatch() != null ? " • Batch " + p.getBatch() : "");
        return new ProfileSummaryDto(p.getId(), p.getName(), "STUDENT", headline);
    }

    public long count() {
        return profileRepository.count();
    }

    private StudentProfile findProfile(Long userId) {
        return profileRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found"));
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
