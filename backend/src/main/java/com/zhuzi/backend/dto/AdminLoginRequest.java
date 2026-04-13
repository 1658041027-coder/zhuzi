package com.zhuzi.backend.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 功能：接收管理员登录请求参数。
 * 参数：username 管理员账号；password 明文密码。
 * 返回：无，作为控制器入参使用。
 */
public record AdminLoginRequest(
        @NotBlank(message = "管理员账号不能为空")
        String username,
        @NotBlank(message = "管理员密码不能为空")
        String password
) {
}
