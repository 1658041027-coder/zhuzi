package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.TutorialEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 功能：提供教程主表的数据访问能力。
 * 参数：无。
 * 返回：无，继承 JpaRepository 标准读写能力。
 */
@Repository
public interface TutorialRepository extends JpaRepository<TutorialEntity, Long> {

    /**
     * 功能：查询全部未删除教程，按更新时间倒序返回。
     * 参数：无。
     * 返回：List<TutorialEntity>，教程列表。
     */
    List<TutorialEntity> findByDeletedFalseOrderByUpdatedAtDesc();

    /**
     * 功能：按编号查询单条未删除教程。
     * 参数：id Long，教程编号。
     * 返回：Optional<TutorialEntity>，查询结果。
     */
    Optional<TutorialEntity> findByIdAndDeletedFalse(Long id);
}
