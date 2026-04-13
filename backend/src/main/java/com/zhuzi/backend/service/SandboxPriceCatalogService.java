package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.SandboxPriceCatalogItemRequest;
import com.zhuzi.backend.dto.SandboxPriceCatalogItemResponse;

import java.util.List;

/**
 * 功能：定义沙盒价格表领域的读取与维护能力。
 * 参数：无。
 * 返回：无，由具体实现类完成业务逻辑。
 */
public interface SandboxPriceCatalogService {

    /**
     * 功能：查询前台可见的已启用沙盒价格表。
     * 参数：无。
     * 返回：List，已启用价格条目列表。
     */
    List<SandboxPriceCatalogItemResponse> listEnabledCatalog();

    /**
     * 功能：查询后台维护视角下的全部沙盒价格表条目。
     * 参数：无。
     * 返回：List，全部价格条目列表。
     */
    List<SandboxPriceCatalogItemResponse> listAllCatalog();

    /**
     * 功能：使用新的价格表快照整体替换当前价格配置。
     * 参数：requests 最新价格条目列表。
     * 返回：List，替换后持久化完成的价格条目列表。
     */
    List<SandboxPriceCatalogItemResponse> replaceCatalog(List<SandboxPriceCatalogItemRequest> requests);
}
