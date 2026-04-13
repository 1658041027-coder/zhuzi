package com.zhuzi.backend.dto.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 功能：承接前端提交的收货地址保存参数。
 * 参数：由 Spring MVC 自动绑定请求体字段。
 * 返回：无，作为请求 DTO 使用。
 */
public record SaveUserAddressRequest(
        @NotBlank(message = "收货人姓名不能为空")
        @Size(max = 20, message = "收货人姓名最长20个字符")
        String recipientName,

        @NotBlank(message = "手机号不能为空")
        @Pattern(regexp = "^1\\d{10}$", message = "请输入正确的手机号")
        String phone,

        @NotBlank(message = "省份不能为空")
        @Size(max = 20, message = "省份最长20个字符")
        String province,

        @NotBlank(message = "城市不能为空")
        @Size(max = 20, message = "城市最长20个字符")
        String city,

        @NotBlank(message = "区县不能为空")
        @Size(max = 20, message = "区县最长20个字符")
        String district,

        @NotBlank(message = "详细地址不能为空")
        @Size(max = 120, message = "详细地址最长120个字符")
        String detailAddress,

        Boolean isDefault
) {
}
