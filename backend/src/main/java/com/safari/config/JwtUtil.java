package com.safari.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.util.Date;

/**
 * Single source of truth for building signed JWTs. The secret is supplied by
 * the caller (loaded from {@code jwt.secret} via configuration) rather than a
 * hardcoded constant, so it can be rotated per-environment.
 */
public final class JwtUtil {

	private JwtUtil() {
	}

	public static String buildToken(String username, String authorities, String secret) {
		SecretKey key = Keys.hmacShaKeyFor(secret.getBytes());
		return Jwts.builder()
				.issuer("safari")
				.subject("JWT Token")
				.claim("username", username)
				.claim("authorities", authorities)
				.issuedAt(new Date())
				.expiration(new Date(System.currentTimeMillis() + SecurityConstants.JWT_EXPIRATION_MS))
				.signWith(key).compact();
	}
}
