package com.alumora.gateway.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * @ConfigurationProperties binds a YAML list via relaxed/indexed-property
 * binding. A plain @Value("${alumora.security.public-paths}") does NOT work
 * here — YAML lists are flattened into indexed keys (public-paths[0],
 * public-paths[1], ...) in the Environment, not one resolvable placeholder,
 * so that raw placeholder lookup fails at startup with
 * PlaceholderResolutionException. Caught only by actually running the app.
 */
@ConfigurationProperties(prefix = "alumora.security")
public record SecurityPathProperties(List<String> publicPaths) {
}
