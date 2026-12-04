package com.alumora.student.service;

import com.alumora.student.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.io.OutputStream;

public interface StudentProfileService {
    void createInitialProfile(CreateProfileRequest request);
    StudentProfileResponse getByUserId(Long userId);
    StudentPublicProfile getPublicByUserId(Long userId);
    StudentProfileResponse updateOwnProfile(Long userId, UpdateStudentProfileRequest request);
    void uploadResume(Long userId, MultipartFile file);
    void streamResume(Long userId, OutputStream out);
    String getResumeFilename(Long userId);
    Page<StudentProfileSummary> search(String department, Integer batchYear, String skill, String query, Pageable pageable);
    void requestResumeReview(Long studentUserId, String studentFullName, com.alumora.student.dto.RequestResumeReviewRequest request);
}
