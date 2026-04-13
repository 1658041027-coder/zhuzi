package com.zhuzi.backend.config;

import com.zhuzi.backend.entity.BeadCategoryEntity;
import com.zhuzi.backend.repository.BeadCategoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;
import java.util.List;

/**
 * 功能：在应用启动时补齐后台珠子分类默认数据。
 * 参数：无。
 * 返回：无，通过启动回调自动执行分类初始化。
 */
@Configuration
public class BeadCategoryBootstrapRunner {

    /**
     * 功能：启动时自动检查并创建默认珠子类型与色系分类。
     * 参数：beadCategoryRepository 珠子分类仓库。
     * 返回：CommandLineRunner，应用启动后执行的初始化任务。
     */
    @Bean
    public CommandLineRunner initDefaultBeadCategories(BeadCategoryRepository beadCategoryRepository) {
        return args -> {
            List<BeadCategoryEntity> defaults = List.of(
                    createDefault("TYPE", "水晶", 10),
                    createDefault("TYPE", "沉香", 20),
                    createDefault("TYPE", "菩提", 30),
                    createDefault("TYPE", "文玩", 40),
                    createDefault("TYPE", "配饰", 50),
                    createDefault("COLOR", "白色系", 10),
                    createDefault("COLOR", "绿色系", 20),
                    createDefault("COLOR", "紫色系", 30)
            );

            for (BeadCategoryEntity entity : defaults) {
                if (!beadCategoryRepository.existsByCategoryKindAndName(entity.getCategoryKind(), entity.getName())) {
                    beadCategoryRepository.save(entity);
                }
            }
        };
    }

    /**
     * 功能：创建单条默认珠子分类实体。
     * 参数：categoryKind 分类类型；name 分类名称；sortOrder 排序值。
     * 返回：BeadCategoryEntity，可直接入库的默认分类实体。
     */
    private BeadCategoryEntity createDefault(String categoryKind, String name, Integer sortOrder) {
        Instant now = Instant.now();
        BeadCategoryEntity entity = new BeadCategoryEntity();
        entity.setCategoryKind(categoryKind);
        entity.setName(name);
        entity.setSortOrder(sortOrder);
        entity.setEnabled(true);
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        return entity;
    }
}
