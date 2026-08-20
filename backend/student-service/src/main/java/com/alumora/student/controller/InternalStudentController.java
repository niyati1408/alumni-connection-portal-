package com.alumora.student.controller;

import com.alumora.student.dto.ProfileSummaryDto;
import com.alumora.student.dto.StudentProfileDto;
import com.alumora.student.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** Internal APIs used by other microservices (protected by InternalKeyFilter). */
@RestController
@RequestMapping("/api/internal/students")
@RequiredArgsConstructor
public class InternalStudentController {

    private final StudentService studentService;

    @GetMapping("/summary/{userId}")
    public ProfileSummaryDto summary(@PathVariable Long userId) {
        return studentService.summary(userId);
    }

    @GetMapping("/count")
    public Map<String, Long> count() {
        return Map.of("count", studentService.count());
    }

    @GetMapping("/{userId}")
    public StudentProfileDto get(@PathVariable Long userId) {
        return studentService.getProfile(userId);
    }
}
