package com.zhuzi.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

/**
 * 功能：接收沙盒价格表维护接口的单条价格项请求。
 * 参数：各字段由 Spring MVC 自动绑定。
 * 返回：无，作为控制器入参使用。
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record SandboxPriceCatalogItemRequest(
        @NotBlank(message = "价格项编码不能为空")
        String code,
        @NotBlank(message = "价格项名称不能为空")
        String name,
        List<String> aliases,
        @NotNull(message = "单价不能为空")
        @DecimalMin(value = "0.0", inclusive = true, message = "单价不能为负数")
        BigDecimal unitPriceYuan,
        Boolean enabled
) {
}
