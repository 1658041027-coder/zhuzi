package com.zhuzi.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * 功能：映射设计记录表，承接工坊与沙盒保存数据。
 * 参数：无。
 * 返回：无，作为 JPA 实体使用。
 */
@Entity
@Table(name = "design_record")
public class DesignRecordEntity {

    @Id
    @Column(name = "id", nullable = false, length = 64)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "route_key", nullable = false, length = 32)
    private String routeKey;

    @Column(name = "route_label", nullable = false, length = 64)
    private String routeLabel;

    @Column(name = "design_name", nullable = false, length = 128)
    private String designName;

    @Column(name = "bead_count", nullable = false)
    private Integer beadCount;

    @Column(name = "bead_name_summary", nullable = false, length = 255)
    private String beadNameSummary;

    @Column(name = "cover_image", columnDefinition = "longtext")
    private String coverImage;

    @Column(name = "bead_names_json", nullable = false, columnDefinition = "longtext")
    private String beadNamesJson;

    @Column(name = "beads_json", nullable = false, columnDefinition = "longtext")
    private String beadsJson;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = false;

    @Column(name = "purchase_count", nullable = false)
    private Integer purchaseCount = 0;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /**
     * 功能：首次入库前补齐创建时间。
     * 参数：无。
     * 返回：void，仅更新实体默认时间字段。
     */
    @PrePersist
    public void prePersist() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    /**
     * 功能：获取作者用户ID。
     * 参数：无。
     * 返回：Long，作者ID。
     */
    public Long getUserId() {
        return userId;
    }

    /**
     * 功能：设置作者用户ID。
     * 参数：userId Long，作者ID。
     * 返回：void。
     */
    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getRouteKey() {
        return routeKey;
    }

    public void setRouteKey(String routeKey) {
        this.routeKey = routeKey;
    }

    public String getRouteLabel() {
        return routeLabel;
    }

    public void setRouteLabel(String routeLabel) {
        this.routeLabel = routeLabel;
    }

    public String getDesignName() {
        return designName;
    }

    public void setDesignName(String designName) {
        this.designName = designName;
    }

    public Integer getBeadCount() {
        return beadCount;
    }

    public void setBeadCount(Integer beadCount) {
        this.beadCount = beadCount;
    }

    public String getBeadNameSummary() {
        return beadNameSummary;
    }

    public void setBeadNameSummary(String beadNameSummary) {
        this.beadNameSummary = beadNameSummary;
    }

    public String getCoverImage() {
        return coverImage;
    }

    public void setCoverImage(String coverImage) {
        this.coverImage = coverImage;
    }

    public String getBeadNamesJson() {
        return beadNamesJson;
    }

    public void setBeadNamesJson(String beadNamesJson) {
        this.beadNamesJson = beadNamesJson;
    }

    public String getBeadsJson() {
        return beadsJson;
    }

    public void setBeadsJson(String beadsJson) {
        this.beadsJson = beadsJson;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean isPublic) {
        this.isPublic = isPublic;
    }

    /**
     * 功能：获取累计购买数。
     * 参数：无。
     * 返回：Integer，购买次数。
     */
    public Integer getPurchaseCount() {
        return purchaseCount;
    }

    /**
     * 功能：设置累计购买数。
     * 参数：purchaseCount Integer，购买次数。
     * 返回：void。
     */
    public void setPurchaseCount(Integer purchaseCount) {
        this.purchaseCount = purchaseCount;
    }
}
