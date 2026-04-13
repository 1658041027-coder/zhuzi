package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.BeadConfigListResponse;
import com.zhuzi.backend.dto.BeadConfigRequest;
import com.zhuzi.backend.dto.BeadConfigResponse;
import com.zhuzi.backend.service.BeadConfigService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 功能：提供珠子配置列表查询与单条更新接口。
 * 参数：无。
 * 返回：无，通过 REST API 暴露珠子配置能力。
 */
@RestController
@RequestMapping("/api/beads/config")
public class BeadConfigController {

    private final BeadConfigService beadConfigService;

    public BeadConfigController(BeadConfigService beadConfigService) {
        this.beadConfigService = beadConfigService;
    }

    /**
     * 功能：返回全部珠子配置及 H5 所需国际化消息包。
     * 参数：无。
     * 返回：BeadConfigListResponse，固定顺序的配置列表。
     */
    @GetMapping
    public BeadConfigListResponse listConfigs() {
        return beadConfigService.listConfigs();
    }

    /**
     * 功能：更新指定 id 的单颗珠子配置。
     * 参数：id 珠子配置主键；request 更新请求体。
     * 返回：ResponseEntity，包含更新后的配置响应。
     */
    @PutMapping("/{id}")
    public ResponseEntity<BeadConfigResponse> updateConfig(@PathVariable Long id, @RequestBody BeadConfigRequest request) {
        return ResponseEntity.ok(beadConfigService.updateConfig(id, request));
    }
}
