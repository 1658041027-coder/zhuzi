package com.zhuzi.backend.dto;

/**
 * 功能：对外返回珠子图片上传结果。
 * 参数：imageUrl 上传成功后的访问地址。
 * 返回：无，作为控制器响应体使用。
 */
public record BeadImageUploadResponse(
        String imageUrl
) {
}
