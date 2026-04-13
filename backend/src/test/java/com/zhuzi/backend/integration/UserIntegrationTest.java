package com.zhuzi.backend.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.zhuzi.backend.dto.user.LoginRequest;
import com.zhuzi.backend.dto.user.RegisterRequest;
import com.zhuzi.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setup() {
        userRepository.deleteAll();
    }

    @Test
    void testUserRegistrationAndLogin() throws Exception {
        // 1. Register User
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setUsername("integrationuser");
        registerRequest.setPassword("IntPass@123");
        registerRequest.setNickname("Integration Test");
        registerRequest.setPhone("13900000001");
        registerRequest.setAgreeTerms(true);
        registerRequest.setAgreePrivacy(true);

        MockMultipartFile requestPart = new MockMultipartFile(
                "request",
                "",
                MediaType.APPLICATION_JSON_VALUE,
                objectMapper.writeValueAsBytes(registerRequest)
        );

        mockMvc.perform(multipart("/api/auth/register")
                .file(requestPart))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("integrationuser"))
                .andExpect(jsonPath("$.user.phone").value("13900000001"));

        // 2. Login
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setIdentifier("integrationuser");
        loginRequest.setPassword("IntPass@123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.user.username").value("integrationuser"));
    }
}
