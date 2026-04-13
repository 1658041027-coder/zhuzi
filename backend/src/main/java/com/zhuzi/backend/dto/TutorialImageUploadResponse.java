package com.zhuzi.backend.dto;

import java.util.List;

/**
 * 功能：返回教程图片上传后的资源列表。
 * 参数：items 上传成功后的图片资源集合。
 * 返回：无，作为响应 DTO 使用。
 */
public record TutorialImageUploadResponse(
        List<TutorialImageItem> items
) {
}
