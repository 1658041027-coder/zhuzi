package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.DesignRecordResponse;
import com.zhuzi.backend.dto.DesignSaveRequest;
import com.zhuzi.backend.service.DesignRecordService;
import jakarta.validation.constraints.NotBlank;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 功能：对外提供设计记录保存、列表、详情、最新记录和删除接口。
 * 参数：无。
 * 返回：无，通过 REST API 暴露业务能力。
 */
@Validated
@RestController
@RequestMapping("/api/designs")
public class DesignController {

    private final DesignRecordService designRecordService;

    public DesignController(DesignRecordService designRecordService) {
        this.designRecordService = designRecordService;
    }

    /**
     * 功能：保存或覆盖一条设计记录。
     * 参数：request 前端提交的设计记录请求体。
     * 返回：Map，与当前前端兼容的保存结果。
     */
    @PostMapping("/save")
    public Map<String, Object> saveDesign(@RequestBody DesignSaveRequest request) {
        DesignRecordResponse design = designRecordService.saveDesign(request);
        long total = designRecordService.listDesigns().size();
        return Map.of(
                "ok", true,
                "design", design,
                "total", total
        );
    }

    /**
     * 功能：查询全部设计记录。
     * 参数：无。
     * 返回：Map，包含倒序设计列表的响应体。
     */
    @GetMapping
    public Map<String, List<DesignRecordResponse>> listDesigns() {
        return Map.of("designs", designRecordService.listDesigns());
    }

    /**
     * 功能：按主键查询设计详情。
     * 参数：id 设计记录主键。
     * 返回：Map，包含设计详情的响应体。
     */
    @GetMapping("/{id}")
    public Map<String, DesignRecordResponse> getDesign(@PathVariable @NotBlank(message = "设计记录主键不能为空") String id) {
        return Map.of("design", designRecordService.getDesign(id));
    }

    /**
     * 功能：查询指定路由最近的一条设计记录。
     * 参数：route 路由键，可选，默认返回工坊设计最近记录。
     * 返回：Map，包含最近设计记录或 null 的响应体。
     */
    @GetMapping("/latest")
    public Map<String, DesignRecordResponse> getLatestDesign(@RequestParam(required = false) String route) {
        Map<String, DesignRecordResponse> body = new HashMap<>();
        body.put("design", designRecordService.getLatestDesign(route));
        return body;
    }

    /**
     * 功能：删除指定设计记录。
     * 参数：id 设计记录主键。
     * 返回：Map，包含删除结果的响应体。
     */
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteDesign(@PathVariable @NotBlank(message = "设计记录主键不能为空") String id) {
        designRecordService.deleteDesign(id);
        return Map.of(
                "ok", true,
                "deletedId", id
        );
    }

    /**
     * 功能：切换设计记录的公开状态。
     * 参数：id 设计记录主键。
     * 返回：Map，包含更新结果和最新设计记录。
     */
    @PostMapping("/{id}/toggle-public")
    public Map<String, Object> togglePublic(@PathVariable @NotBlank(message = "设计记录主键不能为空") String id) {
        DesignRecordResponse design = designRecordService.togglePublic(id);
        return Map.of(
                "ok", true,
                "design", design
        );
    }

    /**
     * 功能：查询所有公开的设计记录。
     * 参数：无。
     * 返回：Map，包含所有公开设计的列表。
     */
    @GetMapping("/public")
    public Map<String, List<DesignRecordResponse>> listPublicDesigns() {
        return Map.of("designs", designRecordService.listPublicDesigns());
    }

    /**
     * 功能：原子递增设计购买数。
     * 参数：id 设计记录主键。
     * 返回：Map，包含操作结果。
     */
    @PostMapping("/{id}/purchase")
    public Map<String, Object> incrementPurchaseCount(@PathVariable @NotBlank(message = "设计记录主键不能为空") String id) {
        designRecordService.incrementPurchaseCount(id);
        return Map.of("ok", true);
    }
}
