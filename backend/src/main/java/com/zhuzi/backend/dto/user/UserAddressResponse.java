package com.zhuzi.backend.dto.user;

import java.time.Instant;

/**
 * 功能：向前端返回用户收货地址详情。
 * 参数：由服务层组装各字段。
 * 返回：无，作为响应 DTO 使用。
 */
public record UserAddressResponse(
        Long id,
        String recipientName,
        String phone,
        String province,
        String city,
        String district,
        String detailAddress,
        Boolean isDefault,
        Instant createdAt,
        Instant updatedAt
) {
}
