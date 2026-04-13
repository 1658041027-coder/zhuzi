package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.BeadCategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 功能：提供珠子分类表的查询、唯一性校验与持久化能力。
 * 参数：无。
 * 返回：无，由 Spring Data JPA 自动生成实现。
 */
public interface BeadCategoryRepository extends JpaRepository<BeadCategoryEntity, Long> {

    /**
     * 功能：按分类类型、排序值和主键顺序查询全部珠子分类。
     * 参数：无。
     * 返回：List<BeadCategoryEntity>，排序后的分类列表。
     */
    List<BeadCategoryEntity> findAllByOrderByCategoryKindAscSortOrderAscIdAsc();

    /**
     * 功能：检查同类型下是否已存在同名分类。
     * 参数：categoryKind 分类类型；name 分类名称。
     * 返回：boolean，存在返回 true。
     */
    boolean existsByCategoryKindAndName(String categoryKind, String name);

    /**
     * 功能：检查同类型下是否存在同名分类，排除当前主键。
     * 参数：categoryKind 分类类型；name 分类名称；id 当前主键。
     * 返回：boolean，存在返回 true。
     */
    boolean existsByCategoryKindAndNameAndIdNot(String categoryKind, String name, Long id);
}
