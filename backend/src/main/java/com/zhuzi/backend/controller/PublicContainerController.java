package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.ContainerResponse;
import com.zhuzi.backend.service.ContainerService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 功能：提供前台公开容器查询接口。
 * 参数：containerService 容器业务服务。
 * 返回：无，由 Spring MVC 暴露 RESTful 接口。
 */
@RestController
@RequestMapping("/api/public/containers")
public class PublicContainerController {

    private final ContainerService containerService;

    public PublicContainerController(ContainerService containerService) {
        this.containerService = containerService;
    }

    @GetMapping
    public List<ContainerResponse> listContainers() {
        return containerService.listAll();
    }
}
