package com.alumora.notification.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

import java.security.PublicKey;
import java.util.Optional;

@Component
@EnableConfigurationProperties(RsaKeyProperties.class)
public class JwtValidator {

    private final PublicKey publicKey;

    public JwtValidator(RsaKeyProperties keyProperties) throws Exception {
        this.publicKey = RsaKeyLoader.loadPublicKey(keyProperties.publicKey());
    }

    public Optional<Claims> validate(String token) {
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
}
