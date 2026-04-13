package com.zhuzi.backend.dto;

/**
 * 功能：承接后台珠子分类新增或更新请求。
 * 参数：categoryKind 分类类型；name 分类名称；sortOrder 排序值；enabled 启用状态。
 * 返回：无，作为控制器请求体使用。
 */
public record BeadCategoryRequest(
        String categoryKind,
        String name,
        Integer sortOrder,
        Boolean enabled
) {
}
