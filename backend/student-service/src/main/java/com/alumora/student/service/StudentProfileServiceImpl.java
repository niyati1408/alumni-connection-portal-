package com.alumora.student.service;

import com.alumora.student.client.ConnectionClient;
import com.alumora.student.dto.*;
import com.alumora.student.entity.StudentProfile;
import com.alumora.student.exception.NotConnectedException;
import com.alumora.student.exception.ProfileNotFoundException;
import com.alumora.student.repository.StudentProfileRepository;
import com.alumora.student.repository.StudentProfileSpecifications;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.OutputStream;

@Service
public class StudentProfileServiceImpl implements StudentProfileService {

    private final StudentProfileRepository studentProfileRepository;
    private final FileStorageService fileStorageService;
    private final ConnectionClient connectionClient;
    private final NotificationDispatcher notificationDispatcher;

    public StudentProfileServiceImpl(StudentProfileRepository studentProfileRepository, FileStorageService fileStorageService,
                                      ConnectionClient connectionClient, NotificationDispatcher notificationDispatcher) {
        this.studentProfileRepository = studentProfileRepository;
        this.fileStorageService = fileStorageService;
        this.connectionClient = connectionClient;
        this.notificationDispatcher = notificationDispatcher;
    }

    @Override
    @Transactional
    public void createInitialProfile(CreateProfileRequest request) {
        if (studentProfileRepository.existsByUserId(request.userId())) {
            return; // idempotent — Auth Service may retry this call
        }
        StudentProfile profile = new StudentProfile();
        profile.setUserId(request.userId());
        profile.setFullName(request.fullName());
        studentProfileRepository.save(profile);
    }

    @Override
    public StudentProfileResponse getByUserId(Long userId) {
        return StudentProfileResponse.from(findByUserIdOrThrow(userId));
    }

    @Override
    public StudentPublicProfile getPublicByUserId(Long userId) {
        return StudentPublicProfile.from(findByUserIdOrThrow(userId));
    }

    @Override
    @Transactional
    public StudentProfileResponse updateOwnProfile(Long userId, UpdateStudentProfileRequest request) {
        // Self-heals the case where Auth Service's best-effort initial-profile Feign call
        // failed (e.g. this service wasn't registered in Eureka yet at registration time —
        // routine on a cold start, not just a theoretical failure mode). Without this, a user
        // caught by that timing window would 404 forever and could never complete onboarding.
        StudentProfile profile = studentProfileRepository.findByUserId(userId).orElseGet(() -> {
            StudentProfile created = new StudentProfile();
            created.setUserId(userId);
            return created;
        });
        profile.setFullName(request.fullName());
        profile.setDepartment(request.department());
        profile.setBatchYear(request.batchYear());
        profile.setBio(request.bio());
        profile.setAvatarUrl(request.avatarUrl());
        profile.replaceSkills(request.skills());
        // Monotonic: once completed, a later edit that omits the flag must never un-complete it.
        profile.setProfileCompleted(profile.isProfileCompleted() || request.profileCompleted());
        return StudentProfileResponse.from(studentProfileRepository.save(profile));
    }

    @Override
    @Transactional
    public void uploadResume(Long userId, MultipartFile file) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    StudentProfile p = new StudentProfile();
                    p.setUserId(userId);
                    p.setFullName("Student");
                    return p;
                });
        String previousStoredName = profile.getResumeUrl();

        String rawName = file.getOriginalFilename();
        String cleanFilename = org.springframework.util.StringUtils.getFilename(rawName != null ? rawName.trim() : "resume.pdf");

        String storedName = fileStorageService.store(file);
        profile.setResumeUrl(storedName);
        profile.setResumeOriginalFilename(cleanFilename != null ? cleanFilename : "resume.pdf");
        studentProfileRepository.save(profile);

        if (previousStoredName != null) {
            fileStorageService.delete(previousStoredName);
        }
    }

    @Override
    public void streamResume(Long userId, OutputStream out) {
        StudentProfile profile = findByUserIdOrThrow(userId);
        if (profile.getResumeUrl() == null) {
            throw new ProfileNotFoundException("This student hasn't uploaded a resume");
        }
        fileStorageService.writeTo(profile.getResumeUrl(), out);
    }

    @Override
    public String getResumeFilename(Long userId) {
        StudentProfile profile = findByUserIdOrThrow(userId);
        return profile.getResumeOriginalFilename();
    }

    @Override
    public Page<StudentProfileSummary> search(String department, Integer batchYear, String skill, String query, Pageable pageable) {
        Specification<StudentProfile> spec = Specification.allOf(
                StudentProfileSpecifications.department(department),
                StudentProfileSpecifications.batchYear(batchYear),
                StudentProfileSpecifications.skill(skill),
                StudentProfileSpecifications.nameContains(query)
        );
        return studentProfileRepository.findAll(spec, pageable).map(StudentProfileSummary::from);
    }

    private StudentProfile findByUserIdOrThrow(Long userId) {
        return studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ProfileNotFoundException("No student profile found for this user"));
    }

    @Override
    public void requestResumeReview(Long studentUserId, String studentFullName, RequestResumeReviewRequest request) {
        if (!connectionClient.areConnected(studentUserId, request.alumniUserId())) {
            throw new NotConnectedException("You can only request a resume review from a connected alumnus");
        }
        notificationDispatcher.notifyResumeReviewRequest(request.alumniUserId(), studentUserId, studentFullName, request.message());
    }
}
