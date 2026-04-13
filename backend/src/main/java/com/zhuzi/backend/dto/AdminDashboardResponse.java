package com.zhuzi.backend.dto;

/**
 * 功能：对外返回后台首页仪表盘统计数据。
 * 参数：各字段由服务层汇总计算。
 * 返回：无，作为控制器响应体使用。
 */
public record AdminDashboardResponse(
        long designTotal,
        long workshopDesignTotal,
        long sandboxDesignTotal,
        long priceCatalogTotal,
        long enabledPriceCatalogTotal,
        String latestDesignUpdatedAt
) {
}
