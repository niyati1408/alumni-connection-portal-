package com.alumora.event.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.time.Instant;

@FeignClient(name = "NOTIFICATION-SERVICE", path = "/internal/notifications")
public interface NotificationClient {

    @PostMapping("/event-reminder")
    void notifyEventReminder(@RequestBody EventReminderRequest request);

    record EventReminderRequest(Long recipientUserId, Long eventId, String eventTitle, Instant eventDateTime) {}
}
