package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.AdminAuthResponse;
import com.zhuzi.backend.dto.AdminLoginRequest;
import com.zhuzi.backend.entity.AdminUserEntity;
import com.zhuzi.backend.repository.AdminUserRepository;
import com.zhuzi.backend.security.AdminSessionStore;
import com.zhuzi.backend.service.AdminAuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;

/**
 * 功能：实现管理员登录、当前用户查询与登出逻辑。
 * 参数：无。
 * 返回：无，通过 Spring 管理为认证服务。
 */
@Service
public class AdminAuthServiceImpl implements AdminAuthService {

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AdminSessionStore adminSessionStore;

    public AdminAuthServiceImpl(AdminUserRepository adminUserRepository,
                                PasswordEncoder passwordEncoder,
                                AdminSessionStore adminSessionStore) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminSessionStore = adminSessionStore;
    }

    /**
     * 功能：校验管理员账号密码并创建登录会话。
     * 参数：request 管理员登录请求。
     * 返回：AdminAuthResponse，登录成功后的会话信息。
     */
    @Override
    @Transactional
    public AdminAuthResponse login(AdminLoginRequest request) {
        if (request == null || !StringUtils.hasText(request.username()) || !StringUtils.hasText(request.password())) {
            throw new BusinessException("管理员账号或密码不能为空");
        }

        AdminUserEntity adminUser = adminUserRepository.findByUsername(request.username().trim())
                .orElseThrow(() -> new BusinessException("管理员账号或密码错误"));

        if (!Boolean.TRUE.equals(adminUser.getEnabled())) {
            throw new BusinessException("管理员账号已被禁用");
        }

        if (!passwordEncoder.matches(request.password(), adminUser.getPasswordHash())) {
            throw new BusinessException("管理员账号或密码错误");
        }

        adminUser.setLastLoginAt(Instant.now());
        adminUser.setUpdatedAt(Instant.now());
        adminUserRepository.save(adminUser);

        return adminSessionStore.createSession(adminUser.getUsername(), adminUser.getDisplayName());
    }

    /**
     * 功能：根据令牌获取当前管理员登录态。
     * 参数：token 登录令牌。
     * 返回：AdminAuthResponse，当前管理员登录信息。
     */
    @Override
    public AdminAuthResponse getCurrentAdmin(String token) {
        AdminAuthResponse response = adminSessionStore.getSession(token);
        if (response == null) {
            throw new BusinessException("管理员登录已失效，请重新登录");
        }
        return response;
    }

    /**
     * 功能：注销管理员当前登录令牌。
     * 参数：token 登录令牌。
     * 返回：void，仅清理会话数据。
     */
    @Override
    public void logout(String token) {
        if (StringUtils.hasText(token)) {
            adminSessionStore.removeSession(token.trim());
        }
    }
}
