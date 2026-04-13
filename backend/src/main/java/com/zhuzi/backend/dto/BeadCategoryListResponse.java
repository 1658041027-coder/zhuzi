package com.zhuzi.backend.dto;

import java.util.List;

/**
 * 功能：对外返回珠子分类列表。
 * 参数：items 珠子分类集合。
 * 返回：无，作为控制器响应体使用。
 */
public record BeadCategoryListResponse(
        List<BeadCategoryResponse> items
) {
}
