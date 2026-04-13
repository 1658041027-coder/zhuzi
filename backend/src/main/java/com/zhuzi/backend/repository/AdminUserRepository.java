package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.AdminUserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * 功能：提供管理员账号表的基础持久化能力。
 * 参数：无。
 * 返回：无，通过 Spring Data JPA 自动生成实现。
 */
public interface AdminUserRepository extends JpaRepository<AdminUserEntity, Long> {

    /**
     * 功能：按用户名查询管理员账号。
     * 参数：username 管理员用户名。
     * 返回：Optional，匹配的管理员账号实体。
     */
    Optional<AdminUserEntity> findByUsername(String username);
}
