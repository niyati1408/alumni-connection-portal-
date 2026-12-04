package com.alumora.gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.PublicKey;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Optional;

/**
 * Verifies JWTs signed by Auth Service using RSA-256. This service only ever
 * holds the public key — it can validate tokens but never mint them.
 */
@Component
@EnableConfigurationProperties(RsaKeyProperties.class)
public class JwtValidator {

    private final PublicKey publicKey;

    @Autowired
    public JwtValidator(RsaKeyProperties keyProperties) throws IOException, NoSuchAlgorithmException, InvalidKeySpecException {
        this.publicKey = loadPublicKey(keyProperties);
    }

    private PublicKey loadPublicKey(RsaKeyProperties keyProperties) throws IOException, NoSuchAlgorithmException, InvalidKeySpecException {
        String pem;
        try (InputStream is = keyProperties.publicKey().getInputStream()) {
            pem = new String(is.readAllBytes());
        }
        String cleaned = pem
                .replace("-----BEGIN PUBLIC KEY-----", "")
                .replace("-----END PUBLIC KEY-----", "")
                .replaceAll("\\s", "");
        byte[] decoded = Base64.getDecoder().decode(cleaned);
        X509EncodedKeySpec spec = new X509EncodedKeySpec(decoded);
        return KeyFactory.getInstance("RSA").generatePublic(spec);
    }

    /**
     * Returns parsed claims if the token is valid (signature + not expired), empty otherwise.
     * Never throws — callers treat empty as "unauthenticated."
     */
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
