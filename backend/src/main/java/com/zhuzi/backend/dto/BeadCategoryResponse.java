package com.zhuzi.backend.dto;

import java.time.Instant;

/**
 * 功能：对外返回单条珠子分类信息。
 * 参数：各字段由服务层组装。
 * 返回：无，作为控制器响应体使用。
 */
public record BeadCategoryResponse(
        Long id,
        String categoryKind,
        String name,
        Integer sortOrder,
        Boolean enabled,
        Instant updatedAt
) {
}
