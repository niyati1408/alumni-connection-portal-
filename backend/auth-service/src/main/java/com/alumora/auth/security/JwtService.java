package com.alumora.auth.security;

import com.alumora.auth.entity.Role;
import com.alumora.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Service;

import java.security.PrivateKey;
import java.security.PublicKey;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

/**
 * Mints and verifies RSA-256-signed access tokens. This is the only service
 * in the system that holds the private key — every other service verifies
 * with the public key only (see docs/architecture.md).
 */
@Service
@EnableConfigurationProperties(RsaKeyProperties.class)
public class JwtService {

    private final PrivateKey privateKey;
    private final PublicKey publicKey;
    private final long accessTokenTtlMinutes;

    public JwtService(RsaKeyProperties keyProperties) throws Exception {
        this.privateKey = RsaKeyLoader.loadPrivateKey(keyProperties.privateKey());
        this.publicKey = RsaKeyLoader.loadPublicKey(keyProperties.publicKey());
        this.accessTokenTtlMinutes = keyProperties.accessTokenTtlMinutes();
    }

    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(accessTokenTtlMinutes * 60);

        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim("email", user.getEmail())
                .claim("role", user.getRole().name())
                .claim("fullName", user.getFullName())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(privateKey, Jwts.SIG.RS256)
                .compact();
    }

    public long getAccessTokenTtlSeconds() {
        return accessTokenTtlMinutes * 60;
    }

    public Optional<Claims> parseAndValidate(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(publicKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            return Optional.of(claims);
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    public Role extractRole(Claims claims) {
        return Role.valueOf(claims.get("role", String.class));
    }
}
