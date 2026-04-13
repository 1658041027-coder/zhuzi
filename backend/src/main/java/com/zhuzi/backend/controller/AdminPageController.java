package com.zhuzi.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * 功能：为后台管理前端提供固定入口地址，将 `/admin` 与 `/admin/` 转发到静态首页。
 * 参数：无。
 * 返回：无，通过 Spring MVC 转发到管理端静态资源。
 */
@Controller
public class AdminPageController {

    /**
     * 功能：将后台管理入口转发到静态页面 `admin/index.html`。
     * 参数：无。
     * 返回：string，Spring MVC 内部转发路径。
     */
    @GetMapping({"/admin", "/admin/"})
    public String adminPage() {
        return "forward:/admin/index.html";
    }
}
