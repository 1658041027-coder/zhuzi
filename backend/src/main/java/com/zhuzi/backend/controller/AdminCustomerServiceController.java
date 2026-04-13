package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.CustomerServiceRequest;
import com.zhuzi.backend.dto.CustomerServiceResponse;
import com.zhuzi.backend.service.BeadImageStorageService;
import com.zhuzi.backend.service.CustomerServiceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 功能：提供后台客服管理接口，支持客服增删改查与二维码上传。
 * 参数：customerService 客服业务服务；imageStorageService 图片存储服务。
 * 返回：无，由 Spring MVC 暴露 RESTful 接口。
 */
@RestController
@RequestMapping("/api/admin/customer-services")
public class AdminCustomerServiceController {

    private final CustomerServiceService customerService;
    private final BeadImageStorageService imageStorageService;

    /**
     * 功能：注入客服管理依赖服务。
     * 参数：customerService 客服业务服务；imageStorageService 图片存储服务。
     * 返回：无。
     */
    public AdminCustomerServiceController(CustomerServiceService customerService,
                                          BeadImageStorageService imageStorageService) {
        this.customerService = customerService;
        this.imageStorageService = imageStorageService;
    }

    /**
     * 功能：查询全部客服列表。
     * 参数：无。
     * 返回：List<CustomerServiceResponse>，客服列表。
     */
    @GetMapping
    public List<CustomerServiceResponse> listCustomerServices() {
        return customerService.listAll();
    }

    /**
     * 功能：新增一条客服记录。
     * 参数：request CustomerServiceRequest，请求体。
     * 返回：ResponseEntity<CustomerServiceResponse>，新增后的客服信息。
     */
    @PostMapping
    public ResponseEntity<CustomerServiceResponse> createCustomerService(@RequestBody CustomerServiceRequest request) {
        return ResponseEntity.ok(customerService.createCustomerService(request));
    }

    /**
     * 功能：更新指定客服记录。
     * 参数：id Long，客服主键；request CustomerServiceRequest，请求体。
     * 返回：ResponseEntity<CustomerServiceResponse>，更新后的客服信息。
     */
    @PutMapping("/{id}")
    public ResponseEntity<CustomerServiceResponse> updateCustomerService(@PathVariable Long id,
                                                                         @RequestBody CustomerServiceRequest request) {
        return ResponseEntity.ok(customerService.updateCustomerService(id, request));
    }

    /**
     * 功能：删除指定客服记录。
     * 参数：id Long，客服主键。
     * 返回：ResponseEntity<Void>，删除成功返回 204。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomerService(@PathVariable Long id) {
        customerService.deleteCustomerService(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 功能：上传客服二维码图片并返回后台托管访问地址。
     * 参数：file MultipartFile，二维码图片文件。
     * 返回：ResponseEntity<Map<String, String>>，包含二维码图片访问地址。
     */
    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadQrCode(@RequestParam("file") MultipartFile file) {
        String imageUrl = imageStorageService.storeOriginal(file);
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        return ResponseEntity.ok(response);
    }
}
