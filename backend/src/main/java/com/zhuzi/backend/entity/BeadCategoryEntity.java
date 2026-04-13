package com.zhuzi.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

/**
 * 功能：映射后台珠子分类表，统一管理珠子类型与珠子色系。
 * 参数：无。
 * 返回：无，作为 JPA 实体供仓库层读写数据库。
 */
@Entity
@Table(
        name = "bead_category",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_bead_category_kind_name", columnNames = {"category_kind", "name"})
        }
)
public class BeadCategoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "category_kind", nullable = false, length = 20)
    private String categoryKind;

    @Column(name = "name", nullable = false, length = 50)
    private String name;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "enabled", nullable = false)
    private Boolean enabled;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /**
     * 功能：获取分类主键。
     * 参数：无。
     * 返回：Long，分类主键。
     */
    public Long getId() {
        return id;
    }

    /**
     * 功能：设置分类主键。
     * 参数：id 分类主键。
     * 返回：void，仅更新实体字段。
     */
    public void setId(Long id) {
        this.id = id;
    }

    /**
     * 功能：获取分类类型。
     * 参数：无。
     * 返回：String，分类类型。
     */
    public String getCategoryKind() {
        return categoryKind;
    }

    /**
     * 功能：设置分类类型。
     * 参数：categoryKind 分类类型。
     * 返回：void，仅更新实体字段。
     */
    public void setCategoryKind(String categoryKind) {
        this.categoryKind = categoryKind;
    }

    /**
     * 功能：获取分类名称。
     * 参数：无。
     * 返回：String，分类名称。
     */
    public String getName() {
        return name;
    }

    /**
     * 功能：设置分类名称。
     * 参数：name 分类名称。
     * 返回：void，仅更新实体字段。
     */
    public void setName(String name) {
        this.name = name;
    }

    /**
     * 功能：获取排序值。
     * 参数：无。
     * 返回：Integer，排序值。
     */
    public Integer getSortOrder() {
        return sortOrder;
    }

    /**
     * 功能：设置排序值。
     * 参数：sortOrder 排序值。
     * 返回：void，仅更新实体字段。
     */
    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    /**
     * 功能：获取启用状态。
     * 参数：无。
     * 返回：Boolean，是否启用。
     */
    public Boolean getEnabled() {
        return enabled;
    }

    /**
     * 功能：设置启用状态。
     * 参数：enabled 是否启用。
     * 返回：void，仅更新实体字段。
     */
    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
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
     * 参数：createdAt 创建时间。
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
     * 参数：updatedAt 更新时间。
     * 返回：void，仅更新实体字段。
     */
    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
