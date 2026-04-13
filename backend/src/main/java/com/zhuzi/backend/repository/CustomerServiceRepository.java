package com.zhuzi.backend.repository;

import com.zhuzi.backend.entity.CustomerServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * 功能：提供对客服表的数据访问操作。
 * 参数：无。
 * 返回：无，继承自 JpaRepository。
 */
@Repository
public interface CustomerServiceRepository extends JpaRepository<CustomerServiceEntity, Long> {
    CustomerServiceEntity findFirstByOrderByIdAsc();
}
