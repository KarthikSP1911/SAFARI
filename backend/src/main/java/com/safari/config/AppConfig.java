package com.safari.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import java.util.Arrays;
import java.util.Collections;

@Configuration
public class AppConfig {

    @Bean
    public SecurityFilterChain springSecurityConfiguration(HttpSecurity http) throws Exception {

        http

                .sessionManagement(
                        sessionManagement -> sessionManagement.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .cors(cors -> {
                    cors.configurationSource(new CorsConfigurationSource() {

                        @Override
                        public CorsConfiguration getCorsConfiguration(HttpServletRequest request) {

                            CorsConfiguration cfg = new CorsConfiguration();

                            cfg.setAllowedOriginPatterns(Collections.singletonList("*"));
                            cfg.setAllowedMethods(Collections.singletonList("*"));
                            cfg.setAllowCredentials(true);
                            cfg.setAllowedHeaders(Collections.singletonList("*"));
                            cfg.setExposedHeaders(Arrays.asList("Authorization"));
                            return cfg;

                        }
                    });
                })

                .authorizeHttpRequests(auth -> {
                    auth
                            .requestMatchers("/swagger-ui*/**", "/v3/api-docs/**").permitAll()
                            .requestMatchers(HttpMethod.POST, "/users", "/auth/login").permitAll()
                            .requestMatchers(HttpMethod.POST, "/ADMIN/driver").permitAll()
                            .requestMatchers(HttpMethod.DELETE, "/ADMIN/driver").hasRole("ADMIN")
                            .requestMatchers("/users/**", "/hello", "/ADMIN/**").hasRole("ADMIN")
                            .requestMatchers("/rides/**", "/cabBooking/**", "cabBooking", "/wallet/**")
                            .hasAnyRole("ADMIN", "USER")
                            .requestMatchers(HttpMethod.PATCH, "/users/**", "/wallet/**").hasAnyRole("ADMIN", "USER")
                            .requestMatchers("/wallet/**").hasRole("USER")
                            .requestMatchers(HttpMethod.GET, "/wallet/getWallet/**").hasRole("ADMIN")
                            .requestMatchers("/payment/**", "/card/**").hasAnyRole("ADMIN", "USER")
                            .anyRequest().authenticated();

                })
                .csrf(csrf -> csrf.disable())
                .addFilterBefore(new JwtTokenValidatorFilter(), BasicAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

}
