package com.zhuzi.backend.dto;

/**
 * 功能：容器新增/修改请求体。
 * 参数：无。
 * 返回：用于接收前端传来的 JSON 参数。
 */
public class ContainerRequest {

    private String name;
    private String imageUrl;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
