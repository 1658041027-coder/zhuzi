package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.DesignRecordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * 功能：提供设计记录表的基础持久化能力。
 * 参数：无。
 * 返回：无，通过 Spring Data JPA 自动生成实现。
 */
public interface DesignRecordRepository extends JpaRepository<DesignRecordEntity, String> {

    /**
     * 功能：按更新时间倒序查询全部设计记录。
     * 参数：无。
     * 返回：List，倒序排列的设计记录实体列表。
     */
    List<DesignRecordEntity> findAllByOrderByUpdatedAtDesc();

    /**
     * 功能：查询指定路由下最近更新的一条设计记录。
     * 参数：routeKey 路由键。
     * 返回：Optional，匹配的最近设计记录。
     */
    Optional<DesignRecordEntity> findFirstByRouteKeyOrderByUpdatedAtDesc(String routeKey);

    /**
     * 功能：统计指定路由下的设计记录数量。
     * 参数：routeKey 路由键。
     * 返回：long，符合条件的设计记录数量。
     */
    long countByRouteKey(String routeKey);

    /**
     * 功能：查询全局最近更新的一条设计记录。
     * 参数：无。
     * 返回：Optional，最近设计记录。
     */
    Optional<DesignRecordEntity> findTopByOrderByUpdatedAtDesc();

    /**
     * 功能：查询所有公开的设计记录。
     * 参数：isPublic 是否公开。
     * 返回：List，公开的设计记录列表。
     */
    List<DesignRecordEntity> findAllByIsPublicOrderByUpdatedAtDesc(Boolean isPublic);

    /**
     * 功能：原子递增设计购买数。
     * 参数：designId 设计记录主键。
     * 返回：int，受影响的行数。
     */
    @Modifying
    @Query("UPDATE DesignRecordEntity d SET d.purchaseCount = d.purchaseCount + 1 WHERE d.id = :designId")
    int incrementPurchaseCount(@Param("designId") String designId);
}
