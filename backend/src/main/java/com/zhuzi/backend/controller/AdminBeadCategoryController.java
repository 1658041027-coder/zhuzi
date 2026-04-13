package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.BeadCategoryListResponse;
import com.zhuzi.backend.dto.BeadCategoryRequest;
import com.zhuzi.backend.dto.BeadCategoryResponse;
import com.zhuzi.backend.service.BeadCategoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 功能：提供后台珠子分类管理接口，支持类型和色系分类的增删改查。
 * 参数：beadCategoryService 珠子分类业务服务。
 * 返回：无，由 Spring MVC 暴露 RESTful 接口。
 */
@RestController
@RequestMapping("/api/admin/bead-categories")
public class AdminBeadCategoryController {

    private final BeadCategoryService beadCategoryService;

    /**
     * 功能：注入珠子分类业务服务。
     * 参数：beadCategoryService 珠子分类业务服务。
     * 返回：无。
     */
    public AdminBeadCategoryController(BeadCategoryService beadCategoryService) {
        this.beadCategoryService = beadCategoryService;
    }

    /**
     * 功能：查询全部珠子分类。
     * 参数：无。
     * 返回：BeadCategoryListResponse，分类列表。
     */
    @GetMapping
    public BeadCategoryListResponse listCategories() {
        return beadCategoryService.listCategories();
    }

    /**
     * 功能：新增一条珠子分类。
     * 参数：request 分类请求体。
     * 返回：ResponseEntity<BeadCategoryResponse>，新增后的分类信息。
     */
    @PostMapping
    public ResponseEntity<BeadCategoryResponse> createCategory(@RequestBody BeadCategoryRequest request) {
        return ResponseEntity.ok(beadCategoryService.createCategory(request));
    }

    /**
     * 功能：更新指定主键的珠子分类。
     * 参数：id 分类主键；request 更新请求体。
     * 返回：ResponseEntity<BeadCategoryResponse>，更新后的分类信息。
     */
    @PutMapping("/{id}")
    public ResponseEntity<BeadCategoryResponse> updateCategory(@PathVariable Long id, @RequestBody BeadCategoryRequest request) {
        return ResponseEntity.ok(beadCategoryService.updateCategory(id, request));
    }

    /**
     * 功能：删除指定主键的珠子分类。
     * 参数：id 分类主键。
     * 返回：ResponseEntity<Void>，删除成功返回 204。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        beadCategoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
