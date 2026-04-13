package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.UserAddressEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 功能：提供用户收货地址表的数据访问能力。
 * 参数：无。
 * 返回：无，继承 JpaRepository 标准读写能力。
 */
@Repository
public interface UserAddressRepository extends JpaRepository<UserAddressEntity, Long> {

    /**
     * 功能：查询指定用户全部未删除地址，并优先返回默认地址与最新更新时间。
     * 参数：userId Long，用户编号。
     * 返回：List<UserAddressEntity>，地址列表。
     */
    List<UserAddressEntity> findByUserIdAndDeletedFalseOrderByIsDefaultDescUpdatedAtDesc(Long userId);

    /**
     * 功能：查询指定用户名下的单条未删除地址。
     * 参数：id Long，地址编号；userId Long，用户编号。
     * 返回：Optional<UserAddressEntity>，匹配地址。
     */
    Optional<UserAddressEntity> findByIdAndUserIdAndDeletedFalse(Long id, Long userId);

    /**
     * 功能：查询指定用户当前默认地址。
     * 参数：userId Long，用户编号。
     * 返回：Optional<UserAddressEntity>，默认地址。
     */
    Optional<UserAddressEntity> findFirstByUserIdAndDeletedFalseAndIsDefaultTrue(Long userId);
}
