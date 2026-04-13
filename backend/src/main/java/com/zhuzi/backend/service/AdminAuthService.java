package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.AdminAuthResponse;
import com.zhuzi.backend.dto.AdminLoginRequest;

/**
 * 功能：定义后台管理员认证和登录态管理能力。
 * 参数：无。
 * 返回：无，由具体实现类完成业务逻辑。
 */
public interface AdminAuthService {

    /**
     * 功能：校验管理员账号密码并生成登录令牌。
     * 参数：request 管理员登录请求。
     * 返回：AdminAuthResponse，登录成功后的登录态信息。
     */
    AdminAuthResponse login(AdminLoginRequest request);

    /**
     * 功能：根据令牌获取当前登录管理员信息。
     * 参数：token 登录令牌。
     * 返回：AdminAuthResponse，当前管理员登录态信息。
     */
    AdminAuthResponse getCurrentAdmin(String token);

    /**
     * 功能：使指定令牌失效，完成管理员登出。
     * 参数：token 登录令牌。
     * 返回：void，登出成功后不返回业务结果。
     */
    void logout(String token);
}
