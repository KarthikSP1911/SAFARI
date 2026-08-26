package com.safari.config;

public interface SecurityConstants {

	public static final String JWT_HEADER = "Authorization";

	// JWT expiry: 24 hours, in milliseconds.
	public static final long JWT_EXPIRATION_MS = 24L * 60 * 60 * 1000;

}
