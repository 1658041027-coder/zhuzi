package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.dto.AdminDashboardResponse;
import com.zhuzi.backend.entity.DesignRecordEntity;
import com.zhuzi.backend.repository.DesignRecordRepository;
import com.zhuzi.backend.repository.SandboxPriceCatalogRepository;
import com.zhuzi.backend.service.AdminDashboardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 功能：实现后台首页统计汇总逻辑。
 * 参数：无。
 * 返回：无，通过 Spring 管理为仪表盘服务。
 */
@Service
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final DesignRecordRepository designRecordRepository;
    private final SandboxPriceCatalogRepository sandboxPriceCatalogRepository;

    public AdminDashboardServiceImpl(DesignRecordRepository designRecordRepository,
                                     SandboxPriceCatalogRepository sandboxPriceCatalogRepository) {
        this.designRecordRepository = designRecordRepository;
        this.sandboxPriceCatalogRepository = sandboxPriceCatalogRepository;
    }

    /**
     * 功能：汇总设计记录和价格表的后台首页统计结果。
     * 参数：无。
     * 返回：AdminDashboardResponse，后台仪表盘数据。
     */
    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        long designTotal = designRecordRepository.count();
        long workshopDesignTotal = designRecordRepository.countByRouteKey("/");
        long sandboxDesignTotal = designRecordRepository.countByRouteKey("/sandbox");
        long priceCatalogTotal = sandboxPriceCatalogRepository.count();
        long enabledPriceCatalogTotal = sandboxPriceCatalogRepository.countByEnabled(Boolean.TRUE);

        DesignRecordEntity latest = designRecordRepository.findTopByOrderByUpdatedAtDesc().orElse(null);
        String latestDesignUpdatedAt = latest == null || latest.getUpdatedAt() == null
                ? null
                : latest.getUpdatedAt().toString();

        return new AdminDashboardResponse(
                designTotal,
                workshopDesignTotal,
                sandboxDesignTotal,
                priceCatalogTotal,
                enabledPriceCatalogTotal,
                latestDesignUpdatedAt
        );
    }
}
