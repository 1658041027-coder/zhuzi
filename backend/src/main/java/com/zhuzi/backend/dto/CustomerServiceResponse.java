package com.zhuzi.backend.dto;

import java.time.Instant;

/**
 * 功能：客服响应体。
 * 参数：无。
 * 返回：返回给前端的客服信息。
 */
public class CustomerServiceResponse {

    private Long id;
    private String name;
    private String qrCodeUrl;
    private Instant createdAt;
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
     * 返回：void，仅更新字段值。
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
     * 返回：void，仅更新字段值。
     */
    public void setName(String name) {
        this.name = name;
    }

    /**
     * 功能：获取二维码图片地址。
     * 参数：无。
     * 返回：String，二维码图片地址。
     */
    public String getQrCodeUrl() {
        return qrCodeUrl;
    }

    /**
     * 功能：设置二维码图片地址。
     * 参数：qrCodeUrl String，二维码图片地址。
     * 返回：void，仅更新字段值。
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
     * 返回：void，仅更新字段值。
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
     * 返回：void，仅更新字段值。
     */
    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
