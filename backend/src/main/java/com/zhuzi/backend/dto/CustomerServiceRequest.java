package com.zhuzi.backend.dto;

/**
 * 功能：客服新增/修改请求体。
 * 参数：无。
 * 返回：用于接收前端传来的 JSON 参数。
 */
public class CustomerServiceRequest {

    private String name;
    private String qrCodeUrl;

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
     * 功能：获取客服二维码地址。
     * 参数：无。
     * 返回：String，二维码图片地址。
     */
    public String getQrCodeUrl() {
        return qrCodeUrl;
    }

    /**
     * 功能：设置客服二维码地址。
     * 参数：qrCodeUrl String，二维码图片地址。
     * 返回：void，仅更新字段值。
     */
    public void setQrCodeUrl(String qrCodeUrl) {
        this.qrCodeUrl = qrCodeUrl;
    }
}
