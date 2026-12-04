package com.alumora.admin.dto;

import java.util.List;

/**
 * Minimal shape for deserializing another service's Spring Data Page<T> JSON
 * response via Feign — only the two fields Admin Service actually needs.
 * Jackson ignores the rest (pageable metadata, sort, etc.) by default.
 */
public record PageResult<T>(List<T> content, long totalElements) {
}
