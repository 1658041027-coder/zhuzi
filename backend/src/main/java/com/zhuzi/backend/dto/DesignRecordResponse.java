package com.zhuzi.backend.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * 功能：对外返回设计记录详情，结构与前端当前保存服务兼容。
 * 参数：各字段由服务层组装。
 * 返回：无，作为控制器响应体使用。
 */
public record DesignRecordResponse(
        String id,
        Long userId,
        String route,
        String routeLabel,
        String designName,
        Integer beadCount,
        List<String> beadNames,
        String beadNameSummary,
        String coverImage,
        Boolean isPublic,
        Integer purchaseCount,
        Instant updatedAt,
        List<Map<String, Object>> beads
) {
}
