package com.safari.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.safari.repository.UserRepository;
import com.safari.entity.Users;
import com.safari.config.JwtUtil;

import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${jwt.secret}")
    private String jwtSecret;

    public static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    public static class LoginResponse {
        private String token;
        private String message;
        private Users user;

        public LoginResponse(String token, String message, Users user) {
            this.token = token;
            this.message = message;
            this.user = user;
        }

        public String getToken() {
            return token;
        }

        public String getMessage() {
            return message;
        }

        public Users getUser() {
            return user;
        }
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest loginRequest) {
        Optional<Users> optUser = userRepository.findByEmail(loginRequest.getEmail());
        if (optUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new LoginResponse(null, "Invalid email or password", null));
        }

        Users user = optUser.get();
        if (passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {

            String jwt = JwtUtil.buildToken(user.getEmail(), user.getRole(), jwtSecret);

            return ResponseEntity.ok(new LoginResponse(jwt, "Login successful", user));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new LoginResponse(null, "Invalid email or password", null));
        }
    }
}
