package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.user.JwtResponse;
import com.zhuzi.backend.dto.user.LoginRequest;
import com.zhuzi.backend.dto.user.RegisterRequest;
import com.zhuzi.backend.model.User;
import com.zhuzi.backend.repository.UserRepository;
import com.zhuzi.backend.security.JwtUtils;
import com.zhuzi.backend.service.AuthCaptchaService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private AuthCaptchaService authCaptchaService;

    @InjectMocks
    private UserServiceImpl userService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testRegisterSuccess() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setPhone("13912345678");
        request.setPassword("Password@123");
        request.setNickname("Test User");
        request.setAgreeTerms(true);
        request.setAgreePrivacy(true);

        when(userRepository.existsByUsernameAndDeletedFalse("testuser")).thenReturn(false);
        when(userRepository.existsByPhoneAndDeletedFalse("13912345678")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("encodedPassword");
        when(passwordEncoder.encode(any(String.class))).thenReturn("encodedRefreshToken");
        when(jwtUtils.generateAccessToken("testuser", "ROLE_USER")).thenReturn("mockAccessToken");
        when(jwtUtils.generateRefreshToken("testuser", "ROLE_USER")).thenReturn("mockRefreshToken");
        when(jwtUtils.getAccessTokenExpiresInSeconds()).thenReturn(86400L);
        when(jwtUtils.getRefreshTokenExpiresInSeconds()).thenReturn(2592000L);
        
        User savedUser = new User();
        savedUser.setId(1L);
        savedUser.setUsername("testuser");
        savedUser.setPhone("13912345678");
        savedUser.setNickname("Test User");
        savedUser.setRole("ROLE_USER");
        savedUser.setDeleted(false);
        
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        JwtResponse response = userService.register(request, null);

        assertNotNull(response);
        assertEquals("testuser", response.getUser().getUsername());
        assertEquals("13912345678", response.getUser().getPhone());
        verify(userRepository, times(2)).save(any(User.class));
    }

    @Test
    void testRegisterUserExists() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setPhone("13912345678");
        request.setNickname("Test User");
        request.setPassword("Password@123");
        request.setAgreeTerms(true);
        request.setAgreePrivacy(true);
        
        when(userRepository.existsByUsernameAndDeletedFalse("testuser")).thenReturn(true);

        BusinessException exception = assertThrows(BusinessException.class, () -> userService.register(request, null));
        assertEquals("用户名已存在", exception.getMessage());
    }

    @Test
    void testLoginSuccess() {
        LoginRequest request = new LoginRequest();
        request.setIdentifier("testuser");
        request.setPassword("Password@123");

        User user = new User();
        user.setUsername("testuser");
        user.setPhone("13912345678");
        user.setPassword("encodedPassword");
        user.setRole("ROLE_USER");

        when(userRepository.findByUsernameOrPhoneAndDeletedFalse("testuser", ""))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Password@123", "encodedPassword")).thenReturn(true);
        when(passwordEncoder.encode(any(String.class))).thenReturn("encodedRefreshToken");
        when(jwtUtils.generateAccessToken("testuser", "ROLE_USER")).thenReturn("mockAccessToken");
        when(jwtUtils.generateRefreshToken("testuser", "ROLE_USER")).thenReturn("mockRefreshToken");
        when(jwtUtils.getAccessTokenExpiresInSeconds()).thenReturn(86400L);
        when(jwtUtils.getRefreshTokenExpiresInSeconds()).thenReturn(2592000L);

        var response = userService.login(request);

        assertNotNull(response);
        assertEquals("mockAccessToken", response.getToken());
        assertEquals("testuser", response.getUser().getUsername());
    }

    @Test
    void testLoginInvalidPassword() {
        LoginRequest request = new LoginRequest();
        request.setIdentifier("testuser");
        request.setPassword("wrongpassword");

        User user = new User();
        user.setUsername("testuser");
        user.setPassword("encodedPassword");

        when(userRepository.findByUsernameOrPhoneAndDeletedFalse("testuser", ""))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongpassword", "encodedPassword")).thenReturn(false);

        BusinessException exception = assertThrows(BusinessException.class, () -> userService.login(request));
        assertEquals("用户名/手机号或密码错误", exception.getMessage());
    }

    @Test
    void testAvatarUploadValidation() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setPhone("13912345678");
        request.setNickname("测试用户");
        request.setPassword("Password@123");
        request.setAgreeTerms(true);
        request.setAgreePrivacy(true);

        when(userRepository.existsByUsernameAndDeletedFalse("testuser")).thenReturn(false);
        when(userRepository.existsByPhoneAndDeletedFalse("13912345678")).thenReturn(false);

        MockMultipartFile largeFile = new MockMultipartFile(
                "avatar", "large.png", "image/png", new byte[3 * 1024 * 1024]
        );

        BusinessException exception = assertThrows(BusinessException.class, () -> userService.register(request, largeFile));
        assertEquals("头像文件不能超过2MB", exception.getMessage());
        
        MockMultipartFile invalidType = new MockMultipartFile(
                "avatar", "test.txt", "text/plain", new byte[10]
        );

        exception = assertThrows(BusinessException.class, () -> userService.register(request, invalidType));
        assertEquals("仅支持 JPG/PNG/WebP 格式", exception.getMessage());
    }
}
