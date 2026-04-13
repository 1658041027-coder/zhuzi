package com.zhuzi.backend.dto;

/**
 * 功能：描述教程中已上传图片的元数据与排序信息。
 * 参数：各字段由前后端在上传、保存教程时传递。
 * 返回：无，作为教程图片项 DTO 使用。
 */
public record TutorialImageItem(
        Integer sortOrder,
        String fileName,
        String imageUrl,
        Long fileSize,
        String contentType
) {
}
