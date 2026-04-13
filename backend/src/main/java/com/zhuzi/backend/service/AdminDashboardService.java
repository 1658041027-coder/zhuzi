package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.AdminDashboardResponse;

/**
 * 功能：定义后台首页仪表盘统计能力。
 * 参数：无。
 * 返回：无，由具体实现类完成业务逻辑。
 */
public interface AdminDashboardService {

    /**
     * 功能：汇总后台首页所需统计数据。
     * 参数：无。
     * 返回：AdminDashboardResponse，后台仪表盘统计结果。
     */
    AdminDashboardResponse getDashboard();
}
