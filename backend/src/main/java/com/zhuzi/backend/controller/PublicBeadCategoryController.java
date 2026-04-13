package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.BeadCategoryListResponse;
import com.zhuzi.backend.service.BeadCategoryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 功能：提供前台公开的珠子分类列表查询接口。
 * 参数：beadCategoryService 珠子分类业务服务。
 * 返回：无，由 Spring MVC 暴露 RESTful 接口。
 */
@RestController
@RequestMapping("/api/public/bead-categories")
public class PublicBeadCategoryController {

    private final BeadCategoryService beadCategoryService;

    public PublicBeadCategoryController(BeadCategoryService beadCategoryService) {
        this.beadCategoryService = beadCategoryService;
    }

    /**
     * 功能：查询全部珠子分类（公开接口）。
     * 参数：无。
     * 返回：BeadCategoryListResponse，分类列表。
     */
    @GetMapping
    public BeadCategoryListResponse listCategories() {
        return beadCategoryService.listCategories();
    }
}
