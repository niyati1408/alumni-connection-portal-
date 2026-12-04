package com.alumora.student.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "NOTIFICATION-SERVICE", path = "/internal/notifications")
public interface NotificationClient {

    @PostMapping("/resume-review-request")
    void notifyResumeReviewRequest(@RequestBody ResumeReviewRequest request);

    record ResumeReviewRequest(Long recipientUserId, Long studentUserId, String studentFullName, String message) {}
}
