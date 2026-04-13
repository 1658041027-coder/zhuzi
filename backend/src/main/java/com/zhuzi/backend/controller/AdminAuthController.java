package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.AdminAuthResponse;
import com.zhuzi.backend.dto.AdminLoginRequest;
import com.zhuzi.backend.service.AdminAuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * 功能：提供后台管理员登录、登出和当前用户信息接口。
 * 参数：无。
 * 返回：无，通过 REST API 暴露管理认证能力。
 */
@RestController
@RequestMapping("/api/admin/auth")
public class AdminAuthController {

    private final AdminAuthService adminAuthService;

    public AdminAuthController(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    /**
     * 功能：校验管理员账号密码并返回登录态令牌。
     * 参数：request 管理员登录请求体。
     * 返回：Map，包含登录成功后的管理员信息。
     */
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody @Valid AdminLoginRequest request) {
        return Map.of(
                "ok", true,
                "admin", adminAuthService.login(request)
        );
    }

    /**
     * 功能：返回当前登录管理员信息。
     * 参数：authorization 请求头中的 Bearer Token。
     * 返回：Map，包含当前管理员会话信息。
     */
    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        return Map.of(
                "ok", true,
                "admin", adminAuthService.getCurrentAdmin(extractToken(authorization))
        );
    }

    /**
     * 功能：注销当前管理员登录态。
     * 参数：authorization 请求头中的 Bearer Token。
     * 返回：Map，包含登出结果。
     */
    @PostMapping("/logout")
    public Map<String, Object> logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        adminAuthService.logout(extractToken(authorization));
        return Map.of("ok", true);
    }

    /**
     * 功能：从 Bearer 请求头中提取原始令牌。
     * 参数：authorization Authorization 请求头原文。
     * 返回：string，提取后的令牌。
     */
    private String extractToken(String authorization) {
        if (!StringUtils.hasText(authorization) || !authorization.startsWith("Bearer ")) {
            return "";
        }
        return authorization.substring(7).trim();
    }
}
