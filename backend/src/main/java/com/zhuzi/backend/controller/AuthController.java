package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.user.JwtResponse;
import com.zhuzi.backend.dto.user.LoginRequest;
import com.zhuzi.backend.dto.user.CaptchaResponse;
import com.zhuzi.backend.dto.user.RefreshTokenRequest;
import com.zhuzi.backend.dto.user.RegisterRequest;
import com.zhuzi.backend.dto.user.UserResponse;
import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.service.AuthCaptchaService;
import com.zhuzi.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthCaptchaService authCaptchaService;

    public AuthController(UserService userService, AuthCaptchaService authCaptchaService) {
        this.userService = userService;
        this.authCaptchaService = authCaptchaService;
    }

    @PostMapping("/register")
    public ResponseEntity<JwtResponse> register(
            @Valid @RequestPart("request") RegisterRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        return ResponseEntity.ok(userService.register(request, avatar));
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(userService.login(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<JwtResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(userService.refreshToken(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@Valid @RequestBody RefreshTokenRequest request) {
        userService.logout(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new BusinessException("AUTH_UNAUTHORIZED", "请先登录后再访问", HttpStatus.UNAUTHORIZED);
        }
        return ResponseEntity.ok(userService.getUserProfileByPrincipal(authentication.getName()));
    }

    @GetMapping("/captcha")
    public ResponseEntity<CaptchaResponse> captcha() {
        return ResponseEntity.ok(authCaptchaService.createChallenge());
    }
}
