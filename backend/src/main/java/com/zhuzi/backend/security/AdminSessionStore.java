package com.zhuzi.backend.security;

import com.zhuzi.backend.dto.AdminAuthResponse;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 功能：以内存方式维护管理员登录会话，支撑当前管理后台的令牌校验。
 * 参数：无。
 * 返回：无，通过 Spring 容器单例管理。
 */
@Component
public class AdminSessionStore {

    private final Map<String, AdminAuthResponse> sessions = new ConcurrentHashMap<>();

    /**
     * 功能：为指定管理员创建新的登录会话。
     * 参数：username 用户名；displayName 展示名。
     * 返回：AdminAuthResponse，包含新令牌的登录态对象。
     */
    public AdminAuthResponse createSession(String username, String displayName) {
        String token = UUID.randomUUID().toString().replace("-", "");
        AdminAuthResponse response = new AdminAuthResponse(token, username, displayName);
        sessions.put(token, response);
        return response;
    }

    /**
     * 功能：根据令牌查询管理员登录会话。
     * 参数：token 登录令牌。
     * 返回：AdminAuthResponse，会话存在时返回对应登录态，否则返回 null。
     */
    public AdminAuthResponse getSession(String token) {
        return sessions.get(token);
    }

    /**
     * 功能：移除指定令牌对应的管理员登录会话。
     * 参数：token 登录令牌。
     * 返回：void，仅删除内存中的会话记录。
     */
    public void removeSession(String token) {
        sessions.remove(token);
    }
}
