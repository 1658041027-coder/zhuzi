package com.zhuzi.backend.config;

import com.zhuzi.backend.entity.AdminUserEntity;
import com.zhuzi.backend.repository.AdminUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;

/**
 * 功能：在应用启动时确保默认管理员账号存在，便于后台管理系统首次登录。
 * 参数：无。
 * 返回：无，通过启动回调自动执行初始化逻辑。
 */
@Configuration
public class AdminBootstrapRunner {

    /**
     * 功能：启动时自动检查并补齐默认管理员 `admin / admin123`。
     * 参数：adminUserRepository 管理员仓库；passwordEncoder 密码加密器。
     * 返回：CommandLineRunner，应用启动后执行的初始化任务。
     */
    @Bean
    public CommandLineRunner initDefaultAdmin(AdminUserRepository adminUserRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            AdminUserEntity admin = adminUserRepository.findByUsername("admin").orElse(null);
            if (admin == null) {
                admin = new AdminUserEntity();
                admin.setUsername("admin");
                admin.setDisplayName("系统管理员");
                admin.setEnabled(Boolean.TRUE);
                admin.setPasswordHash(passwordEncoder.encode("admin123"));
                admin.setUpdatedAt(Instant.now());
                adminUserRepository.save(admin);
                return;
            }

            admin.setDisplayName(admin.getDisplayName() == null || admin.getDisplayName().isBlank() ? "系统管理员" : admin.getDisplayName());
            admin.setEnabled(Boolean.TRUE.equals(admin.getEnabled()));
            if (!passwordEncoder.matches("admin123", admin.getPasswordHash())) {
                admin.setPasswordHash(passwordEncoder.encode("admin123"));
            }
            admin.setUpdatedAt(Instant.now());
            adminUserRepository.save(admin);
        };
    }
}
