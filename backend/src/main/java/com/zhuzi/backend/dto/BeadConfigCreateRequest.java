package com.zhuzi.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;

/**
 * 功能：承接后台新增珠子配置请求。
 * 参数：slotId 固定槽位编号；type 类型；name 名字；color 色系；size 尺寸；imageUrl 图片地址。
 * 返回：无，作为控制器请求体使用。
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class BeadConfigCreateRequest {

    private Long slotId;
    private String type;
    private String name;
    private String color;
    private BigDecimal price;
    private Integer sequence;
    private BigDecimal size;
    private String imageUrl;

    /**
     * 功能：提供 Jackson 反序列化所需的无参构造函数。
     * 参数：无。
     * 返回：无。
     */
    public BeadConfigCreateRequest() {
    }

    /**
     * 功能：获取固定槽位编号。
     * 参数：无。
     * 返回：Long，固定槽位编号。
     */
    public Long getSlotId() {
        return slotId;
    }

    /**
     * 功能：设置固定槽位编号。
     * 参数：slotId 固定槽位编号。
     * 返回：void，仅更新字段。
     */
    public void setSlotId(Long slotId) {
        this.slotId = slotId;
    }

    /**
     * 功能：获取珠子类型。
     * 参数：无。
     * 返回：String，珠子类型。
     */
    public String getType() {
        return type;
    }

    /**
     * 功能：设置珠子类型。
     * 参数：type 珠子类型。
     * 返回：void，仅更新字段。
     */
    public void setType(String type) {
        this.type = type;
    }

    /**
     * 功能：获取珠子名字。
     * 参数：无。
     * 返回：String，珠子名字。
     */
    public String getName() {
        return name;
    }

    /**
     * 功能：设置珠子名字。
     * 参数：name 珠子名字。
     * 返回：void，仅更新字段。
     */
    public void setName(String name) {
        this.name = name;
    }

    /**
     * 功能：获取珠子色系。
     * 参数：无。
     * 返回：String，珠子色系。
     */
    public String getColor() {
        return color;
    }

    /**
     * 功能：设置珠子色系。
     * 参数：color 珠子色系。
     * 返回：void，仅更新字段。
     */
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

    /**
     * 功能：获取珠子尺寸。
     * 参数：无。
     * 返回：BigDecimal，珠子尺寸。
     */
    public BigDecimal getSize() {
        return size;
    }

    /**
     * 功能：设置珠子尺寸。
     * 参数：size 珠子尺寸。
     * 返回：void，仅更新字段。
     */
    public void setSize(BigDecimal size) {
        this.size = size;
    }

    /**
     * 功能：获取图片地址。
     * 参数：无。
     * 返回：String，图片地址。
     */
    public String getImageUrl() {
        return imageUrl;
    }

    /**
     * 功能：设置图片地址。
     * 参数：imageUrl 图片地址。
     * 返回：void，仅更新字段。
     */
    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
