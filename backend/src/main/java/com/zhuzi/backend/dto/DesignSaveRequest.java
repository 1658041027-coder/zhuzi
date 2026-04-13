package com.zhuzi.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * 功能：接收前端保存设计时提交的完整请求结构。
 * 参数：各字段由 Spring MVC 自动绑定。
 * 返回：无，作为控制器入参使用。
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record DesignSaveRequest(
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
