package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.BeadConfigCreateRequest;
import com.zhuzi.backend.dto.BeadConfigResponse;
import com.zhuzi.backend.dto.BeadImageUploadResponse;
import com.zhuzi.backend.service.BeadConfigService;
import com.zhuzi.backend.service.BeadImageStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * 功能：提供后台珠子配置新增、删除与图片上传接口。
 * 参数：beadConfigService 珠子配置服务；beadImageStorageService 图片存储服务。
 * 返回：无，通过 REST API 暴露后台管理能力。
 */
@RestController
@RequestMapping("/api/admin/beads")
public class AdminBeadConfigController {

    private final BeadConfigService beadConfigService;
    private final BeadImageStorageService beadImageStorageService;

    /**
     * 功能：注入珠子配置和图片存储服务。
     * 参数：beadConfigService 珠子配置服务；beadImageStorageService 图片存储服务。
     * 返回：无。
     */
    public AdminBeadConfigController(BeadConfigService beadConfigService,
                                     BeadImageStorageService beadImageStorageService) {
        this.beadConfigService = beadConfigService;
        this.beadImageStorageService = beadImageStorageService;
    }

    /**
     * 功能：新增指定槽位的珠子配置。
     * 参数：request 新增请求体。
     * 返回：ResponseEntity<BeadConfigResponse>，新增后的配置响应。
     */
    @PostMapping
    public ResponseEntity<BeadConfigResponse> createConfig(@RequestBody BeadConfigCreateRequest request) {
        return ResponseEntity.ok(beadConfigService.createConfig(request));
    }

    /**
     * 功能：更新指定主键的珠子配置。
     * 参数：id 槽位主键；request 更新请求体。
     * 返回：ResponseEntity<BeadConfigResponse>，更新后的配置响应。
     */
    @PutMapping("/{id}")
    public ResponseEntity<BeadConfigResponse> updateConfig(@PathVariable Long id, @RequestBody com.zhuzi.backend.dto.BeadConfigRequest request) {
        return ResponseEntity.ok(beadConfigService.updateConfig(id, request));
    }

    /**
     * 功能：删除指定槽位的珠子配置。
     * 参数：id 槽位主键。
     * 返回：ResponseEntity<Void>，删除成功返回 204。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteConfig(@PathVariable Long id) {
        beadConfigService.deleteConfig(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 功能：上传珠子图片并返回可访问地址。
     * 参数：file 上传文件。
     * 返回：ResponseEntity<BeadImageUploadResponse>，上传后的访问地址。
     */
    @PostMapping("/upload")
    public ResponseEntity<BeadImageUploadResponse> uploadImage(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(new BeadImageUploadResponse(beadImageStorageService.store(file)));
    }
}
