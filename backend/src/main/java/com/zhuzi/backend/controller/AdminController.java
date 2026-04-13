package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.AdminDashboardResponse;
import com.zhuzi.backend.dto.DesignRecordResponse;
import com.zhuzi.backend.dto.SandboxPriceCatalogItemRequest;
import com.zhuzi.backend.dto.SandboxPriceCatalogItemResponse;
import com.zhuzi.backend.service.AdminDashboardService;
import com.zhuzi.backend.service.DesignRecordService;
import com.zhuzi.backend.service.SandboxPriceCatalogService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * 功能：提供后台管理系统的仪表盘、设计管理和价格表管理接口。
 * 参数：无。
 * 返回：无，通过 REST API 暴露后台管理能力。
 */
@Validated
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminDashboardService adminDashboardService;
    private final DesignRecordService designRecordService;
    private final SandboxPriceCatalogService sandboxPriceCatalogService;

    public AdminController(AdminDashboardService adminDashboardService,
                           DesignRecordService designRecordService,
                           SandboxPriceCatalogService sandboxPriceCatalogService) {
        this.adminDashboardService = adminDashboardService;
        this.designRecordService = designRecordService;
        this.sandboxPriceCatalogService = sandboxPriceCatalogService;
    }

    /**
     * 功能：返回后台首页仪表盘统计数据。
     * 参数：无。
     * 返回：Map，包含后台统计汇总信息。
     */
    @GetMapping("/dashboard")
    public Map<String, AdminDashboardResponse> dashboard() {
        return Map.of("dashboard", adminDashboardService.getDashboard());
    }

    /**
     * 功能：返回后台设计记录管理列表。
     * 参数：无。
     * 返回：Map，包含全部设计记录列表。
     */
    @GetMapping("/designs")
    public Map<String, List<DesignRecordResponse>> listDesigns() {
        return Map.of("designs", designRecordService.listDesigns());
    }

    /**
     * 功能：返回后台设计记录详情。
     * 参数：id 设计记录主键。
     * 返回：Map，包含设计详情。
     */
    @GetMapping("/designs/{id}")
    public Map<String, DesignRecordResponse> getDesign(@PathVariable @NotBlank(message = "设计记录主键不能为空") String id) {
        return Map.of("design", designRecordService.getDesign(id));
    }

    /**
     * 功能：删除后台管理中的指定设计记录。
     * 参数：id 设计记录主键。
     * 返回：Map，包含删除结果。
     */
    @DeleteMapping("/designs/{id}")
    public Map<String, Object> deleteDesign(@PathVariable @NotBlank(message = "设计记录主键不能为空") String id) {
        designRecordService.deleteDesign(id);
        return Map.of(
                "ok", true,
                "deletedId", id
        );
    }

    /**
     * 功能：返回后台管理视角下的全部沙盒价格表。
     * 参数：无。
     * 返回：Map，包含全部价格条目列表。
     */
    @GetMapping("/catalogs/sandbox-price")
    public Map<String, List<SandboxPriceCatalogItemResponse>> listCatalog() {
        return Map.of("catalog", sandboxPriceCatalogService.listAllCatalog());
    }

    /**
     * 功能：整体替换后台沙盒价格表配置。
     * 参数：requests 最新价格条目快照。
     * 返回：Map，包含替换后的价格表数据。
     */
    @PutMapping("/catalogs/sandbox-price")
    public Map<String, Object> replaceCatalog(@RequestBody List<@Valid SandboxPriceCatalogItemRequest> requests) {
        List<SandboxPriceCatalogItemResponse> catalog = sandboxPriceCatalogService.replaceCatalog(requests);
        return Map.of(
                "ok", true,
                "catalog", catalog,
                "total", catalog.size()
        );
    }
}
