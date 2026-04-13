package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.TutorialImageUploadResponse;
import com.zhuzi.backend.dto.TutorialRequest;
import com.zhuzi.backend.dto.TutorialResponse;
import com.zhuzi.backend.service.TutorialAdminService;
import com.zhuzi.backend.service.TutorialImageStorageService;
import jakarta.validation.Valid;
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

import java.util.List;

/**
 * 功能：提供后台教程管理与教程图片上传接口。
 * 参数：tutorialAdminService 教程业务服务；tutorialImageStorageService 教程图片存储服务。
 * 返回：无，由 Spring MVC 暴露 REST 接口。
 */
@RestController
@RequestMapping("/api/admin/tutorials")
public class AdminTutorialController {

    private final TutorialAdminService tutorialAdminService;
    private final TutorialImageStorageService tutorialImageStorageService;

    public AdminTutorialController(TutorialAdminService tutorialAdminService,
                                   TutorialImageStorageService tutorialImageStorageService) {
        this.tutorialAdminService = tutorialAdminService;
        this.tutorialImageStorageService = tutorialImageStorageService;
    }

    /**
     * 功能：查询全部教程列表。
     * 参数：无。
     * 返回：List<TutorialResponse>，教程列表。
     */
    @GetMapping
    public List<TutorialResponse> listTutorials() {
        return tutorialAdminService.listTutorials();
    }

    /**
     * 功能：读取单条教程详情。
     * 参数：id Long，教程编号。
     * 返回：ResponseEntity<TutorialResponse>，教程详情。
     */
    @GetMapping("/{id}")
    public ResponseEntity<TutorialResponse> getTutorial(@PathVariable Long id) {
        return ResponseEntity.ok(tutorialAdminService.getTutorial(id));
    }

    /**
     * 功能：创建新教程。
     * 参数：request TutorialRequest，教程保存请求。
     * 返回：ResponseEntity<TutorialResponse>，创建后的教程详情。
     */
    @PostMapping
    public ResponseEntity<TutorialResponse> createTutorial(@Valid @RequestBody TutorialRequest request) {
        return ResponseEntity.ok(tutorialAdminService.createTutorial(request));
    }

    /**
     * 功能：更新指定教程。
     * 参数：id Long，教程编号；request TutorialRequest，教程保存请求。
     * 返回：ResponseEntity<TutorialResponse>，更新后的教程详情。
     */
    @PutMapping("/{id}")
    public ResponseEntity<TutorialResponse> updateTutorial(@PathVariable Long id, @Valid @RequestBody TutorialRequest request) {
        return ResponseEntity.ok(tutorialAdminService.updateTutorial(id, request));
    }

    /**
     * 功能：删除指定教程。
     * 参数：id Long，教程编号。
     * 返回：ResponseEntity<Void>，删除成功响应。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTutorial(@PathVariable Long id) {
        tutorialAdminService.deleteTutorial(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * 功能：上传教程图片，支持单张或多张上传。
     * 参数：files MultipartFile[]，上传文件数组。
     * 返回：ResponseEntity<TutorialImageUploadResponse>，上传结果。
     */
    @PostMapping("/upload-images")
    public ResponseEntity<TutorialImageUploadResponse> uploadImages(@RequestParam("files") MultipartFile[] files) {
        return ResponseEntity.ok(new TutorialImageUploadResponse(tutorialImageStorageService.storeImages(files)));
    }

    /**
     * 功能：删除单个后台托管的教程图片文件。
     * 参数：imageUrl String，图片访问地址。
     * 返回：ResponseEntity<Void>，删除成功响应。
     */
    @DeleteMapping("/upload-image")
    public ResponseEntity<Void> deleteUploadedImage(@RequestParam("imageUrl") String imageUrl) {
        tutorialAdminService.deleteManagedImage(imageUrl);
        return ResponseEntity.noContent().build();
    }
}
