package com.safari;

import com.safari.config.JwtUtil;
import com.safari.entity.Users;
import com.safari.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end checks of the Spring Security rules in AppConfig, with the real
 * filter chain and JWT validation (in-memory H2 database, see
 * src/test/resources/application.properties).
 */
@SpringBootTest
@AutoConfigureMockMvc
class SecurityRulesTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Value("${jwt.secret}")
    private String jwtSecret;

    private String bearer(String email, String role) {
        return "Bearer " + JwtUtil.buildToken(email, role, jwtSecret);
    }

    @Test
    void anonymousCannotReachAdminEndpoints() throws Exception {
        mockMvc.perform(get("/admin/drivers")).andExpect(status().is4xxClientError());
        mockMvc.perform(post("/admin/driver").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().is4xxClientError());
    }

    @Test
    void regularUserCannotReachAdminEndpoints() throws Exception {
        String user = bearer("rider@example.com", "ROLE_USER");
        mockMvc.perform(get("/admin/drivers").header("Authorization", user)).andExpect(status().isForbidden());
        mockMvc.perform(delete("/admin/driver/someone@example.com").header("Authorization", user))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/rides/admin/history").header("Authorization", user)).andExpect(status().isForbidden());
        mockMvc.perform(get("/users").header("Authorization", user)).andExpect(status().isForbidden());
        mockMvc.perform(post("/wallet/createWallet").param("email", "x@example.com").header("Authorization", user))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanReachAdminEndpoints() throws Exception {
        // (/admin/drivers answers 400 on an empty DB, so use an endpoint that is
        // always 200 for an authorized admin.)
        mockMvc.perform(get("/rides/admin/history").header("Authorization", bearer("admin@example.com", "ROLE_ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void publicSignUpCannotSelfAssignAdmin() throws Exception {
        String body = """
                {"username":"mallory","password":"secret123","email":"mallory@example.com",
                 "phone":"9000000001","address":"Somewhere","role":"admin"}
                """;
        mockMvc.perform(post("/users").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().is2xxSuccessful());

        Users saved = userRepository.findByEmail("mallory@example.com").orElseThrow();
        assertEquals("ROLE_USER", saved.getRole());
    }

    @Test
    void invalidTokenDoesNotBreakPublicLogin() throws Exception {
        // Unknown user -> 401 from the controller, not an error from the JWT filter.
        mockMvc.perform(post("/auth/login")
                .header("Authorization", "Bearer not-a-real-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"nobody@example.com\",\"password\":\"x\"}"))
                .andExpect(status().isUnauthorized());
    }
}
