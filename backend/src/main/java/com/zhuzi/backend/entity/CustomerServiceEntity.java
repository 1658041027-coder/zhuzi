package com.zhuzi.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * 功能：映射客服表，用于管理客服名称与二维码图片。
 * 参数：无。
 * 返回：无，作为 JPA 实体供仓库层读写数据库。
 */
@Entity
@Table(name = "customer_service")
public class CustomerServiceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "qr_code_url", nullable = false, length = 500)
    private String qrCodeUrl;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /**
     * 功能：获取客服主键。
     * 参数：无。
     * 返回：Long，客服主键。
     */
    public Long getId() {
        return id;
    }

    /**
     * 功能：设置客服主键。
     * 参数：id Long，客服主键。
     * 返回：void，仅更新实体字段。
     */
    public void setId(Long id) {
        this.id = id;
    }

    /**
     * 功能：获取客服名称。
     * 参数：无。
     * 返回：String，客服名称。
     */
    public String getName() {
        return name;
    }

    /**
     * 功能：设置客服名称。
     * 参数：name String，客服名称。
     * 返回：void，仅更新实体字段。
     */
    public void setName(String name) {
        this.name = name;
    }

    /**
     * 功能：获取客服二维码图片地址。
     * 参数：无。
     * 返回：String，二维码图片地址。
     */
    public String getQrCodeUrl() {
        return qrCodeUrl;
    }

    /**
     * 功能：设置客服二维码图片地址。
     * 参数：qrCodeUrl String，二维码图片地址。
     * 返回：void，仅更新实体字段。
     */
    public void setQrCodeUrl(String qrCodeUrl) {
        this.qrCodeUrl = qrCodeUrl;
    }

    /**
     * 功能：获取创建时间。
     * 参数：无。
     * 返回：Instant，创建时间。
     */
    public Instant getCreatedAt() {
        return createdAt;
    }

    /**
     * 功能：设置创建时间。
     * 参数：createdAt Instant，创建时间。
     * 返回：void，仅更新实体字段。
     */
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    /**
     * 功能：获取更新时间。
     * 参数：无。
     * 返回：Instant，更新时间。
     */
    public Instant getUpdatedAt() {
        return updatedAt;
    }

    /**
     * 功能：设置更新时间。
     * 参数：updatedAt Instant，更新时间。
     * 返回：void，仅更新实体字段。
     */
    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
