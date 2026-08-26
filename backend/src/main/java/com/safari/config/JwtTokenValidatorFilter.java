package com.safari.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.SecretKey;
import java.io.IOException;

public class JwtTokenValidatorFilter extends OncePerRequestFilter {

	private static final String BEARER_PREFIX = "Bearer ";

	private final String jwtSecret;

	public JwtTokenValidatorFilter(String jwtSecret) {
		this.jwtSecret = jwtSecret;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {

		String jwt = request.getHeader(SecurityConstants.JWT_HEADER);

		if (jwt != null) {

			try {

				if (!jwt.startsWith(BEARER_PREFIX)) {
					throw new BadCredentialsException("Malformed Authorization header");
				}
				jwt = jwt.substring(BEARER_PREFIX.length());

				SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes());

				Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(jwt).getPayload();

				String username = String.valueOf(claims.get("username"));

				String authorities = (String) claims.get("authorities");

				Authentication auth = new UsernamePasswordAuthenticationToken(username, null,
						AuthorityUtils.commaSeparatedStringToAuthorityList(authorities));

				SecurityContextHolder.getContext().setAuthentication(auth);

			} catch (BadCredentialsException e) {
				throw e;
			} catch (Exception e) {
				throw new BadCredentialsException("Invalid Token received..");
			}

		}

		filterChain.doFilter(request, response);
	}

	@Override
	protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {

		return request.getServletPath().equals("/signIn");
	}

}
