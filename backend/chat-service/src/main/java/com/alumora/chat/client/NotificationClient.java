package com.alumora.chat.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "NOTIFICATION-SERVICE", path = "/internal/notifications")
public interface NotificationClient {

    @PostMapping("/new-message")
    void notifyNewMessage(@RequestBody NewMessageRequest request);

    record NewMessageRequest(Long recipientUserId, Long senderUserId, String senderFullName, String preview) {}
}
