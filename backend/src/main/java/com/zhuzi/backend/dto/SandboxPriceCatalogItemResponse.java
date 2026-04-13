package com.zhuzi.backend.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * 功能：对外返回沙盒价格表条目数据。
 * 参数：各字段由服务层组装。
 * 返回：无，作为控制器响应体使用。
 */
public record SandboxPriceCatalogItemResponse(
        Long id,
        String code,
        String name,
        List<String> aliases,
        BigDecimal unitPriceYuan,
        Boolean enabled
) {
}
