package com.shopreply.crm.security;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopreply.crm.entity.AppUser;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();
    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {
    };

    private final ObjectMapper objectMapper;
    private final byte[] secret;
    private final long expirationMinutes;

    public JwtService(
            ObjectMapper objectMapper,
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-minutes}") long expirationMinutes) {
        this.objectMapper = objectMapper;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMinutes = expirationMinutes;
    }

    public String createToken(AppUser user) {
        Instant now = Instant.now();
        Map<String, Object> header = new LinkedHashMap<>();
        header.put("alg", "HS256");
        header.put("typ", "JWT");

        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("sub", user.getEmail());
        claims.put("userId", user.getId().toString());
        claims.put("workspaceId", user.getWorkspace().getId().toString());
        claims.put("iat", now.getEpochSecond());
        claims.put("exp", now.plusSeconds(expirationMinutes * 60).getEpochSecond());

        String headerPart = encodeJson(header);
        String claimsPart = encodeJson(claims);
        String unsignedToken = headerPart + "." + claimsPart;
        return unsignedToken + "." + sign(unsignedToken);
    }

    public AuthenticatedUser parseToken(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                throw new JwtAuthenticationException("Invalid token");
            }

            String unsignedToken = parts[0] + "." + parts[1];
            if (!constantTimeEquals(sign(unsignedToken), parts[2])) {
                throw new JwtAuthenticationException("Invalid token signature");
            }

            Map<String, Object> claims = decodeJson(parts[1]);
            Object expiration = claims.get("exp");
            if (!(expiration instanceof Number)) {
                throw new JwtAuthenticationException("Invalid token expiration");
            }

            long exp = ((Number) expiration).longValue();
            if (Instant.now().getEpochSecond() >= exp) {
                throw new JwtAuthenticationException("Token expired");
            }

            return new AuthenticatedUser(
                    UUID.fromString(requiredClaim(claims, "userId")),
                    UUID.fromString(requiredClaim(claims, "workspaceId")),
                    requiredClaim(claims, "sub"));
        } catch (JwtAuthenticationException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new JwtAuthenticationException("Invalid token");
        }
    }

    private String encodeJson(Map<String, Object> value) {
        try {
            return URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(value));
        } catch (Exception exception) {
            throw new JwtAuthenticationException("Token creation failed");
        }
    }

    private Map<String, Object> decodeJson(String value) {
        try {
            return objectMapper.readValue(URL_DECODER.decode(value), MAP_TYPE);
        } catch (Exception exception) {
            throw new JwtAuthenticationException("Token parsing failed");
        }
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return URL_ENCODER.encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new JwtAuthenticationException("Token signing failed");
        }
    }

    private boolean constantTimeEquals(String left, String right) {
        return java.security.MessageDigest.isEqual(
                left.getBytes(StandardCharsets.UTF_8),
                right.getBytes(StandardCharsets.UTF_8));
    }

    private String requiredClaim(Map<String, Object> claims, String key) {
        Object value = claims.get(key);
        if (!(value instanceof String text) || text.isBlank()) {
            throw new JwtAuthenticationException("Missing token claim");
        }
        return text;
    }
}
