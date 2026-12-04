package com.alumora.connection.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "NOTIFICATION-SERVICE", path = "/internal/notifications")
public interface NotificationClient {

    @PostMapping("/connection-request")
    void notifyConnectionRequest(@RequestBody ConnectionEventRequest request);

    @PostMapping("/connection-accepted")
    void notifyConnectionAccepted(@RequestBody ConnectionEventRequest request);

    record ConnectionEventRequest(Long recipientUserId, Long actorUserId, String actorFullName) {}
}
