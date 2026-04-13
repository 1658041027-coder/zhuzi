package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.BeadConfigEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 功能：提供珠子配置表的基础持久化能力。
 * 参数：无。
 * 返回：无，通过 Spring Data JPA 自动生成实现。
 */
public interface BeadConfigRepository extends JpaRepository<BeadConfigEntity, Long> {

    /**
     * 功能：按主键顺序查询全部珠子配置，用于固定槽位顺序渲染。
     * 参数：无。
     * 返回：List，按 id 升序排列的珠子配置实体列表。
     */
    List<BeadConfigEntity> findAllByOrderByIdAsc();
}
