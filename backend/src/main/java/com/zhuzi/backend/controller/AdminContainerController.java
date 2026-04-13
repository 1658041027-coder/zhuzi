package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.ContainerRequest;
import com.zhuzi.backend.dto.ContainerResponse;
import com.zhuzi.backend.service.ContainerService;
import com.zhuzi.backend.service.BeadImageStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 功能：提供后台容器管理接口，支持容器的增删改查。
 * 参数：containerService 容器业务服务。
 * 返回：无，由 Spring MVC 暴露 RESTful 接口。
 */
@RestController
@RequestMapping("/api/admin/containers")
public class AdminContainerController {

    private final ContainerService containerService;
    private final BeadImageStorageService imageStorageService;

    public AdminContainerController(ContainerService containerService, BeadImageStorageService imageStorageService) {
        this.containerService = containerService;
        this.imageStorageService = imageStorageService;
    }

    @GetMapping
    public List<ContainerResponse> listContainers() {
        return containerService.listAll();
    }

    @PostMapping
    public ResponseEntity<ContainerResponse> createContainer(@RequestBody ContainerRequest request) {
        return ResponseEntity.ok(containerService.createContainer(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContainerResponse> updateContainer(@PathVariable Long id, @RequestBody ContainerRequest request) {
        return ResponseEntity.ok(containerService.updateContainer(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContainer(@PathVariable Long id) {
        containerService.deleteContainer(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadContainerImage(@RequestParam("file") MultipartFile file) {
        String imageUrl = imageStorageService.storeOriginal(file);
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        return ResponseEntity.ok(response);
    }
}
