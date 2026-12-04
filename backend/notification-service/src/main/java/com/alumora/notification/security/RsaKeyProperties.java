package com.alumora.notification.security;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.core.io.Resource;

@ConfigurationProperties(prefix = "alumora.jwt")
public record RsaKeyProperties(Resource publicKey) {
}
