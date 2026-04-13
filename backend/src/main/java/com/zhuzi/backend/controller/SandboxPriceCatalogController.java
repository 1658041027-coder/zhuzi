package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.SandboxPriceCatalogItemRequest;
import com.zhuzi.backend.dto.SandboxPriceCatalogItemResponse;
import com.zhuzi.backend.service.SandboxPriceCatalogService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * 功能：提供沙盒价格表读取与维护接口。
 * 参数：无。
 * 返回：无，通过 REST API 暴露业务能力。
 */
@RestController
@RequestMapping("/api/catalogs/sandbox-price")
public class SandboxPriceCatalogController {

    private final SandboxPriceCatalogService sandboxPriceCatalogService;

    public SandboxPriceCatalogController(SandboxPriceCatalogService sandboxPriceCatalogService) {
        this.sandboxPriceCatalogService = sandboxPriceCatalogService;
    }

    /**
     * 功能：查询沙盒价格表，默认返回启用条目；后台维护时可传 `all=true`。
     * 参数：all 是否返回全部条目。
     * 返回：Map，包含价格表数组的响应体。
     */
    @GetMapping
    public Map<String, List<SandboxPriceCatalogItemResponse>> listCatalog(@RequestParam(defaultValue = "false") boolean all) {
        List<SandboxPriceCatalogItemResponse> catalog = all
                ? sandboxPriceCatalogService.listAllCatalog()
                : sandboxPriceCatalogService.listEnabledCatalog();
        return Map.of("catalog", catalog);
    }

    /**
     * 功能：整体替换沙盒价格表配置。
     * 参数：requests 最新价格表快照。
     * 返回：Map，包含替换后的价格表数组与统计数量。
     */
    @PutMapping
    public Map<String, Object> replaceCatalog(@RequestBody List<@Valid SandboxPriceCatalogItemRequest> requests) {
        List<SandboxPriceCatalogItemResponse> catalog = sandboxPriceCatalogService.replaceCatalog(requests);
        return Map.of(
                "ok", true,
                "catalog", catalog,
                "total", catalog.size()
        );
    }
}
