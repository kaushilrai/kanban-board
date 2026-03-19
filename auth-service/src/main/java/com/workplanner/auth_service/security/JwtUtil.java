package com.workplanner.auth_service.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    // ================= GENERATE TOKEN =================
    public String generateToken(String userId, String role, String name) {

        Key key = Keys.hmacShaKeyFor(secret.getBytes());

        return Jwts.builder()
                .claim("userId", userId)     // EMP001 / MANAGER_001
                .claim("role", role)         // ROLE_EMPLOYEE / ROLE_MANAGER
                .claim("name", name)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(key)
                .compact();
    }

    // ================= VALIDATE TOKEN =================
    public boolean validateToken(String token) {
        try {
            getAllClaims(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    // ================= EXTRACT USER ID =================
    public String extractUserId(String token) {
        return getAllClaims(token).get("userId", String.class);
    }

    // ================= EXTRACT ROLE =================
    public String extractRole(String token) {
        return getAllClaims(token).get("role", String.class);
    }

    // ================= INTERNAL =================
    private Claims getAllClaims(String token) {

        Key key = Keys.hmacShaKeyFor(secret.getBytes());

        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
