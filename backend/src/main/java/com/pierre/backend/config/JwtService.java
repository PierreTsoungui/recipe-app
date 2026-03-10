package com.pierre.backend.config;

import java.security.Key;
import java.util.Base64.Decoder;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class JwtService {
    private final Key secretKey ;
    private final long expirationMs;
    public JwtService(
        @Value("${JWT_SECRET}") String secret,
        @Value("${JWT_LOGIN_EXPIRATION_MS}") long loginExpirationMs,
        @Value("${JWT_EMAIL_EXPIRATION_MS}") long emailExpirationMs
    ) {
        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.expirationMs = loginExpirationMs;
    }
    
    public String generateToken(String subject, String type, long expirationMs, String role) {

        long now = System.currentTimeMillis();

            var builder = Jwts.builder()
             .setSubject(subject)
            .claim("type", type);

        if ("AUTH".equals(type) && role != null) builder.claim("role", role);
        
        return builder
            .setIssuedAt(new Date(now))
            .setExpiration(new Date(now + expirationMs))
            .signWith(secretKey, SignatureAlgorithm.HS256)
            .compact();
    }
    public String generateLoginToken(String subject, String role) {
        return generateToken(subject, "AUTH", expirationMs, role);
    }
    public String generateEmailToken(String subject) {
        return generateToken(subject, "EMAIL_VERIFICATION", expirationMs, null);
    }

    public String validateToken(String token, String expectedType) {

        var claims = Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody();

        String type = claims.get("type", String.class);

        if (!expectedType.equals(type)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token type");
        }
        if(claims.getExpiration().before(new Date())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token expired");
        }

        return claims.getSubject();
    }
}