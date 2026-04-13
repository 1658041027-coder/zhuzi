package com.zhuzi.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * 功能：将本地上传目录映射为 Spring 静态资源，供 H5 和后台直接访问图片。
 * 参数：无。
 * 返回：无，通过 WebMvcConfigurer 注册资源处理器。
 */
@Configuration
public class UploadStaticResourceConfig implements WebMvcConfigurer {

    /**
     * 功能：配置静态资源的跨域访问。
     */
    @Override
    public void addCorsMappings(org.springframework.web.servlet.config.annotation.CorsRegistry registry) {
        registry.addMapping("/uploads/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "OPTIONS")
                .maxAge(3600);
    }

    /**
     * 功能：注册上传图片目录到 `/uploads/**` 路径。
     * 参数：registry 资源处理器注册器。
     * 返回：void，仅向 Spring MVC 注册资源映射。
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 智能路径检测：优先使用 backend 目录下的 upload-data，否则使用运行目录下的 upload-data
        Path rootPath = Paths.get(System.getProperty("user.dir")).toAbsolutePath().normalize();
        Path backendUploadPath = rootPath.resolve("backend").resolve("upload-data");
        Path rootUploadPath = rootPath.resolve("upload-data");
        
        Path uploadPath;
        if (java.nio.file.Files.exists(backendUploadPath)) {
            uploadPath = backendUploadPath;
        } else {
            uploadPath = rootUploadPath;
        }
        
        // 确保目录存在
        try {
            java.nio.file.Files.createDirectories(uploadPath);
        } catch (java.io.IOException ignored) {}

        // 规范化资源路径，Windows 需 file:/D:/... 格式且必须以 / 结尾
        String location = "file:" + uploadPath.toAbsolutePath().toString().replace("\\", "/") + "/";
        
        System.out.println("[UploadConfig] Detected Upload Path: " + uploadPath);
        System.out.println("[UploadConfig] Static Resource Location: " + location);
        
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(location);
    }
}
