package com.alumora.connection.dto;

/** status: NONE | PENDING_SENT | PENDING_RECEIVED | ACCEPTED */
public record ConnectionStatusResponse(String status, Long connectionId) {
}
