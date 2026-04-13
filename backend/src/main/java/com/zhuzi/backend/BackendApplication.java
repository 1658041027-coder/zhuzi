package com.zhuzi.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 功能：Spring Boot 3 后端应用启动入口。
 * 参数：args 启动参数。
 * 返回：void，启动嵌入式应用服务器。
 */
@SpringBootApplication
public class BackendApplication {

    /**
     * 功能：启动珠子工坊后端服务。
     * 参数：args 启动参数。
     * 返回：void，启动完成后进入服务监听状态。
     */
    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }
}
