package com.zhuzi.backend.dto.user;

import jakarta.validation.constraints.NotBlank;

/**
 * 功能：承载刷新访问令牌时提交的刷新令牌。
 * 参数：refreshToken 刷新令牌字符串。
 * 返回：无，供控制器接收请求体。
 */
public class RefreshTokenRequest {
    @NotBlank(message = "刷新令牌不能为空")
    private String refreshToken;

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
}
