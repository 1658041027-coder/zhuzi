package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.SandboxPriceCatalogEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 功能：提供沙盒价格表条目的基础持久化能力。
 * 参数：无。
 * 返回：无，通过 Spring Data JPA 自动生成实现。
 */
public interface SandboxPriceCatalogRepository extends JpaRepository<SandboxPriceCatalogEntity, Long> {

    /**
     * 功能：按启用状态和编码顺序查询价格表，用于前台读取。
     * 参数：enabled 是否启用。
     * 返回：List，符合条件的价格条目列表。
     */
    List<SandboxPriceCatalogEntity> findByEnabledOrderByCodeAsc(Boolean enabled);

    /**
     * 功能：按编码顺序查询全部价格表条目，用于后台维护。
     * 参数：无。
     * 返回：List，全部价格条目列表。
     */
    List<SandboxPriceCatalogEntity> findAllByOrderByCodeAsc();

    /**
     * 功能：统计指定启用状态下的价格条目数量。
     * 参数：enabled 启用状态。
     * 返回：long，符合条件的价格条目数量。
     */
    long countByEnabled(Boolean enabled);
}
