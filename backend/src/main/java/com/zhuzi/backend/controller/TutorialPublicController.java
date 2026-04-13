package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.TutorialResponse;
import com.zhuzi.backend.service.TutorialAdminService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 功能：提供面向前台 H5 的公开教程查询接口，仅支持读取。
 * 参数：tutorialAdminService 后台教程业务服务（复用其装配与清洗逻辑）。
 * 返回：无，由 Spring MVC 暴露 REST 接口。
 */
@RestController
@RequestMapping("/api/tutorials")
public class TutorialPublicController {

    private final TutorialAdminService tutorialAdminService;

    public TutorialPublicController(TutorialAdminService tutorialAdminService) {
        this.tutorialAdminService = tutorialAdminService;
    }

    /**
     * 功能：读取单条教程详情（仅允许已发布的教程对外可见）。
     * 参数：id Long，教程编号。
     * 返回：ResponseEntity<TutorialResponse>，教程详情或 404。
     */
    @GetMapping("/{id}")
    public ResponseEntity<TutorialResponse> getPublicTutorial(@PathVariable Long id) {
        TutorialResponse response = tutorialAdminService.getTutorial(id);
        if (!"PUBLISHED".equalsIgnoreCase(String.valueOf(response.status()))) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(response);
    }
}

