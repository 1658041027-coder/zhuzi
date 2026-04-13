package com.zhuzi.backend.dto;

import java.time.Instant;
import java.util.List;

/**
 * 功能：向后台管理页返回教程详情。
 * 参数：由服务层组装教程基础字段、正文和图片资源。
 * 返回：无，作为响应 DTO 使用。
 */
public record TutorialResponse(
        Long id,
        String title,
        String contentHtml,
        String contentPreview,
        String coverImageUrl,
        String status,
        List<TutorialImageItem> images,
        Instant createdAt,
        Instant updatedAt,
        Instant publishedAt
) {
}
