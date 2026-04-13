package com.zhuzi.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * 功能：映射串珠教程主表，保存教程正文、封面、状态和图片资源 JSON。
 * 参数：无。
 * 返回：无，作为 JPA 实体供仓库层读写数据库。
 */
@Entity
@Table(name = "tutorial")
public class TutorialEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "title", nullable = false, length = 120)
    private String title;

    @Column(name = "content_html", nullable = false, columnDefinition = "LONGTEXT")
    private String contentHtml;

    @Column(name = "content_preview", nullable = false, length = 500)
    private String contentPreview;

    @Column(name = "cover_image_url", length = 500)
    private String coverImageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private TutorialStatus status;

    @Column(name = "image_items_json", nullable = false, columnDefinition = "LONGTEXT")
    private String imageItemsJson;

    @Column(name = "deleted", nullable = false)
    private Boolean deleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "published_at")
    private Instant publishedAt;

    /**
     * 功能：在首次入库前补齐时间和默认值字段。
     * 参数：无。
     * 返回：void，仅更新实体字段。
     */
    @PrePersist
    public void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
        if (this.imageItemsJson == null) {
            this.imageItemsJson = "[]";
        }
        if (this.contentHtml == null) {
            this.contentHtml = "";
        }
        if (this.contentPreview == null) {
            this.contentPreview = "";
        }
        if (this.status == null) {
            this.status = TutorialStatus.DRAFT;
        }
    }

    /**
     * 功能：在更新前刷新更新时间。
     * 参数：无。
     * 返回：void，仅更新实体字段。
     */
    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContentHtml() {
        return contentHtml;
    }

    public void setContentHtml(String contentHtml) {
        this.contentHtml = contentHtml;
    }

    public String getContentPreview() {
        return contentPreview;
    }

    public void setContentPreview(String contentPreview) {
        this.contentPreview = contentPreview;
    }

    public String getCoverImageUrl() {
        return coverImageUrl;
    }

    public void setCoverImageUrl(String coverImageUrl) {
        this.coverImageUrl = coverImageUrl;
    }

    public TutorialStatus getStatus() {
        return status;
    }

    public void setStatus(TutorialStatus status) {
        this.status = status;
    }

    public String getImageItemsJson() {
        return imageItemsJson;
    }

    public void setImageItemsJson(String imageItemsJson) {
        this.imageItemsJson = imageItemsJson;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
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

    public Instant getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(Instant publishedAt) {
        this.publishedAt = publishedAt;
    }
}
