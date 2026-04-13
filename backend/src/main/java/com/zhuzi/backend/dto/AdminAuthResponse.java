package com.zhuzi.backend.dto;

/**
 * 功能：对外返回管理员登录态信息。
 * 参数：token 鉴权令牌；username 用户名；displayName 展示名。
 * 返回：无，作为控制器响应体使用。
 */
public record AdminAuthResponse(
        String token,
        String username,
        String displayName
) {
}
