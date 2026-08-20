package com.alumora.alumni.dto;

/** Lightweight profile info used by other services for enrichment. */
public record ProfileSummaryDto(Long userId, String name, String role, String headline) {}
