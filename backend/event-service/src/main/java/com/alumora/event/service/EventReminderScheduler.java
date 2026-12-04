package com.alumora.event.service;

import com.alumora.event.entity.Event;
import com.alumora.event.entity.EventRegistration;
import com.alumora.event.repository.EventRegistrationRepository;
import com.alumora.event.repository.EventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/**
 * Finds registrations for events starting within the next 24 hours that
 * haven't been reminded yet, and fires one reminder each. reminderSentAt is
 * set in the same transaction as the dispatch call is queued, so a retry of
 * this job (next run) never double-sends.
 */
@Component
public class EventReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(EventReminderScheduler.class);
    private static final Duration REMINDER_WINDOW = Duration.ofHours(24);

    private final EventRegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private final NotificationDispatcher notificationDispatcher;

    public EventReminderScheduler(EventRegistrationRepository registrationRepository, EventRepository eventRepository,
                                   NotificationDispatcher notificationDispatcher) {
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
        this.notificationDispatcher = notificationDispatcher;
    }

    @Scheduled(fixedRate = 30, timeUnit = java.util.concurrent.TimeUnit.MINUTES)
    @Transactional
    public void sendDueReminders() {
        Instant now = Instant.now();
        List<EventRegistration> due = registrationRepository.findDueForReminder(now, now.plus(REMINDER_WINDOW));

        for (EventRegistration registration : due) {
            Event event = eventRepository.findById(registration.getEventId()).orElse(null);
            if (event == null) {
                continue;
            }
            notificationDispatcher.notifyEventReminder(registration.getUserId(), event.getId(), event.getTitle(), event.getDateTime());
            registration.setReminderSentAt(now);
            registrationRepository.save(registration);
        }

        if (!due.isEmpty()) {
            log.info("Dispatched {} event reminder(s)", due.size());
        }
    }
}
