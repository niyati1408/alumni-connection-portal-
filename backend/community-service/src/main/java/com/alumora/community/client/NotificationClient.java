package com.alumora.community.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "NOTIFICATION-SERVICE", path = "/internal/notifications")
public interface NotificationClient {

    @PostMapping("/post-interaction")
    void notifyPostInteraction(@RequestBody PostInteractionRequest request);

    record PostInteractionRequest(Long recipientUserId, Long actorUserId, String actorFullName, String interactionType, Long postId) {}
}
