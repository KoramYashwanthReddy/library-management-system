package com.yashwanth.librarymanagement.modules.auth.security;

import com.yashwanth.librarymanagement.modules.auth.config.AuthenticationProperties;
import com.yashwanth.librarymanagement.modules.auth.exception.InvalidTokenException;
import com.yashwanth.librarymanagement.modules.auth.exception.TokenExpiredException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import javax.crypto.SecretKey;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final AuthenticationProperties properties;
    private final Clock clock;

    public String generateAccessToken(CustomUserDetails userDetails) {
        Instant issuedAt = clock.instant();
        Instant expiresAt = issuedAt.plus(properties.jwt().accessTokenTtl());
        return Jwts.builder()
                .issuer(properties.jwt().issuer())
                .subject(userDetails.getUsername())
                .claims(Map.of(
                        "uid", userDetails.id().toString(),
                        "role", userDetails.user().getRole().name(),
                        "typ", "access"))
                .issuedAt(Date.from(issuedAt))
                .expiration(Date.from(expiresAt))
                .signWith(signingKey())
                .compact();
    }

    public Instant accessTokenExpiresAt() {
        return clock.instant().plus(properties.jwt().accessTokenTtl());
    }

    public String extractUsername(String token) {
        return claims(token).getSubject();
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        String username = extractUsername(token);
        Claims tokenClaims = claims(token);
        boolean issuedAfterPasswordChange = true;
        if (userDetails instanceof CustomUserDetails customUserDetails
                && customUserDetails.user().getPasswordChangedAt() != null) {
            issuedAfterPasswordChange = !tokenClaims.getIssuedAt()
                    .toInstant()
                    .isBefore(customUserDetails.user().getPasswordChangedAt());
        }
        return username.equals(userDetails.getUsername()) && !isExpired(token) && issuedAfterPasswordChange;
    }

    private boolean isExpired(String token) {
        return claims(token).getExpiration().before(Date.from(clock.instant()));
    }

    private Claims claims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(signingKey())
                    .requireIssuer(properties.jwt().issuer())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException exception) {
            throw new TokenExpiredException("JWT has expired");
        } catch (JwtException | IllegalArgumentException exception) {
            throw new InvalidTokenException("JWT is invalid");
        }
    }

    private SecretKey signingKey() {
        String secret = properties.jwt().secret();
        byte[] keyBytes = isBase64(secret) ? Decoders.BASE64.decode(secret) : secret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    private boolean isBase64(String value) {
        try {
            Decoders.BASE64.decode(value);
            return true;
        } catch (RuntimeException exception) {
            return false;
        }
    }
}
