package com.alumora.admin.dto.external;

import java.time.Instant;

/** Subset of event-service's EventResponse. */
public record EventView(Long id, String title, Instant dateTime, String createdByFullName, long registeredCount, String status) {
}
