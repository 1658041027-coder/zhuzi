package com.zhuzi.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/**
 * 功能：提供基础健康检查接口，便于联调和部署探活。
 * 参数：无。
 * 返回：无，通过 REST API 暴露存活状态。
 */
@RestController
@RequestMapping("/api/health")
public class HealthController {

    /**
     * 功能：返回后端服务当前存活状态与时间戳。
     * 参数：无。
     * 返回：Map，包含健康状态与服务时间。
     */
    @GetMapping
    public Map<String, Object> health() {
        return Map.of(
                "ok", true,
                "service", "zhuzi-backend",
                "time", Instant.now().toString()
        );
    }
}
