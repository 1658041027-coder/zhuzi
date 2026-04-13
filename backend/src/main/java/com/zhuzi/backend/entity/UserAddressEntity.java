package com.zhuzi.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * 功能：映射用户收货地址表，用于保存每个用户的地址记录。
 * 参数：无。
 * 返回：无，作为 JPA 实体供仓库层读写数据库。
 */
@Entity
@Table(name = "user_address")
public class UserAddressEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "recipient_name", nullable = false, length = 20)
    private String recipientName;

    @Column(name = "phone", nullable = false, length = 11)
    private String phone;

    @Column(name = "province", nullable = false, length = 20)
    private String province;

    @Column(name = "city", nullable = false, length = 20)
    private String city;

    @Column(name = "district", nullable = false, length = 20)
    private String district;

    @Column(name = "detail_address", nullable = false, length = 120)
    private String detailAddress;

    @Column(name = "is_default", nullable = false)
    private Boolean isDefault = false;

    @Column(name = "deleted", nullable = false)
    private Boolean deleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /**
     * 功能：在首次落库前补齐默认时间字段。
     * 参数：无。
     * 返回：void，仅更新实体字段。
     */
    @PrePersist
    public void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    /**
     * 功能：在更新前刷新更新时间字段。
     * 参数：无。
     * 返回：void，仅更新实体字段。
     */
    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    /**
     * 功能：获取地址主键。
     * 参数：无。
     * 返回：Long，地址主键。
     */
    public Long getId() {
        return id;
    }

    /**
     * 功能：设置地址主键。
     * 参数：id Long，地址主键。
     * 返回：void，仅更新实体字段。
     */
    public void setId(Long id) {
        this.id = id;
    }

    /**
     * 功能：获取所属用户编号。
     * 参数：无。
     * 返回：Long，所属用户编号。
     */
    public Long getUserId() {
        return userId;
    }

    /**
     * 功能：设置所属用户编号。
     * 参数：userId Long，所属用户编号。
     * 返回：void，仅更新实体字段。
     */
    public void setUserId(Long userId) {
        this.userId = userId;
    }

    /**
     * 功能：获取收货人姓名。
     * 参数：无。
     * 返回：String，收货人姓名。
     */
    public String getRecipientName() {
        return recipientName;
    }

    /**
     * 功能：设置收货人姓名。
     * 参数：recipientName String，收货人姓名。
     * 返回：void，仅更新实体字段。
     */
    public void setRecipientName(String recipientName) {
        this.recipientName = recipientName;
    }

    /**
     * 功能：获取手机号。
     * 参数：无。
     * 返回：String，手机号。
     */
    public String getPhone() {
        return phone;
    }

    /**
     * 功能：设置手机号。
     * 参数：phone String，手机号。
     * 返回：void，仅更新实体字段。
     */
    public void setPhone(String phone) {
        this.phone = phone;
    }

    /**
     * 功能：获取省份。
     * 参数：无。
     * 返回：String，省份。
     */
    public String getProvince() {
        return province;
    }

    /**
     * 功能：设置省份。
     * 参数：province String，省份。
     * 返回：void，仅更新实体字段。
     */
    public void setProvince(String province) {
        this.province = province;
    }

    /**
     * 功能：获取城市。
     * 参数：无。
     * 返回：String，城市。
     */
    public String getCity() {
        return city;
    }

    /**
     * 功能：设置城市。
     * 参数：city String，城市。
     * 返回：void，仅更新实体字段。
     */
    public void setCity(String city) {
        this.city = city;
    }

    /**
     * 功能：获取区县。
     * 参数：无。
     * 返回：String，区县。
     */
    public String getDistrict() {
        return district;
    }

    /**
     * 功能：设置区县。
     * 参数：district String，区县。
     * 返回：void，仅更新实体字段。
     */
    public void setDistrict(String district) {
        this.district = district;
    }

    /**
     * 功能：获取详细地址。
     * 参数：无。
     * 返回：String，详细地址。
     */
    public String getDetailAddress() {
        return detailAddress;
    }

    /**
     * 功能：设置详细地址。
     * 参数：detailAddress String，详细地址。
     * 返回：void，仅更新实体字段。
     */
    public void setDetailAddress(String detailAddress) {
        this.detailAddress = detailAddress;
    }

    /**
     * 功能：获取是否默认地址。
     * 参数：无。
     * 返回：Boolean，是否默认地址。
     */
    public Boolean getIsDefault() {
        return isDefault;
    }

    /**
     * 功能：设置是否默认地址。
     * 参数：isDefault Boolean，是否默认地址。
     * 返回：void，仅更新实体字段。
     */
    public void setIsDefault(Boolean isDefault) {
        this.isDefault = isDefault;
    }

    /**
     * 功能：获取逻辑删除标记。
     * 参数：无。
     * 返回：Boolean，逻辑删除标记。
     */
    public Boolean getDeleted() {
        return deleted;
    }

    /**
     * 功能：设置逻辑删除标记。
     * 参数：deleted Boolean，逻辑删除标记。
     * 返回：void，仅更新实体字段。
     */
    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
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
