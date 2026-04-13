package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.CustomerServiceResponse;
import com.zhuzi.backend.service.CustomerServiceService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 功能：提供前台 H5 使用的公开客服查询接口。
 * 参数：customerService 客服业务服务。
 * 返回：无，由 Spring MVC 暴露 REST 接口。
 */
@RestController
@RequestMapping("/api/public/customer-service")
public class PublicCustomerServiceController {

    private final CustomerServiceService customerService;

    public PublicCustomerServiceController(CustomerServiceService customerService) {
        this.customerService = customerService;
    }

    /**
     * 功能：返回前台默认展示的一条客服信息。
     * 参数：无。
     * 返回：CustomerServiceResponse，客服名称与二维码地址。
     */
    @GetMapping("/primary")
    public CustomerServiceResponse getPrimaryCustomerService() {
        return customerService.getPrimaryCustomerService();
    }
}
