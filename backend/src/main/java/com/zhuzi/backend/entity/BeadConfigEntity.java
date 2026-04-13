package com.zhuzi.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * 功能：映射珠子配置表，承接 H5 六个固定槽位的类型、色值、尺寸与图片配置。
 * 参数：无。
 * 返回：无，作为 JPA 实体使用。
 */
@Entity
@Table(name = "beads")
public class BeadConfigEntity {

    @Id
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "type", nullable = false, length = 50)
    private String type;

    @Column(name = "name", nullable = false, length = 80)
    private String name;

    @Column(name = "color", nullable = false, length = 30)
    private String color;

    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price = BigDecimal.ZERO;

    @Column(name = "sequence", nullable = false)
    private Integer sequence = 0;

    @Column(name = "size", nullable = false, precision = 5, scale = 2)
    private BigDecimal size;

    @Column(name = "image_url", nullable = false, length = 255)
    private String imageUrl;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /**
     * 功能：首次入库前补齐更新时间。
     * 参数：无。
     * 返回：void，仅维护实体默认时间字段。
     */
    @PrePersist
    public void prePersist() {
        if (updatedAt == null) {
            updatedAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    /**
     * 功能：获取珠子名称。
     * 参数：无。
     * 返回：String，珠子名称。
     */
    public String getName() {
        return name;
    }

    /**
     * 功能：设置珠子名称。
     * 参数：name 珠子名称。
     * 返回：void，仅更新实体字段。
     */
    public void setName(String name) {
        this.name = name;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getSequence() {
        return sequence;
    }

    public void setSequence(Integer sequence) {
        this.sequence = sequence;
    }

    public BigDecimal getSize() {
        return size;
    }

    public void setSize(BigDecimal size) {
        this.size = size;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
