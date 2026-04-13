package com.zhuzi.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;

/**
 * 功能：对外返回珠子配置响应结构，兼容 H5 渲染与后台管理使用。
 * 参数：各字段由服务层组装。
 * 返回：无，作为控制器响应体使用。
 */
public record BeadConfigResponse(
        Long id,
        String type,
        String name,
        String color,
        BigDecimal price,
        Integer sequence,
        BigDecimal size,
        String imageUrl,
        Instant updatedAt,
        Map<String, String> i18n
) {
}
