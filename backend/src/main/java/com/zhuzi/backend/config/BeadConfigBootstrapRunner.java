package com.zhuzi.backend.config;

import com.zhuzi.backend.entity.BeadConfigEntity;
import com.zhuzi.backend.repository.BeadConfigRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * 功能：在应用启动时补齐 H5 珠子配置的 6 个固定槽位默认数据。
 * 参数：无。
 * 返回：无，通过启动回调自动执行默认配置初始化。
 */
@Configuration
public class BeadConfigBootstrapRunner {

    /**
     * 功能：启动时自动检查并创建 6 个珠子配置槽位，避免后台和 H5 首屏出现空白。
     * 参数：beadConfigRepository 珠子配置仓库。
     * 返回：CommandLineRunner，应用启动后执行的初始化任务。
     */
    @Bean
    public CommandLineRunner initDefaultBeadConfigs(BeadConfigRepository beadConfigRepository) {
        return args -> {
            if (beadConfigRepository.count() > 0) {
                return;
            }

            List<BeadConfigEntity> defaults = List.of(
                    createDefault(1L, "水晶", "白水晶", "#F2F4F8", new BigDecimal("6.0"),
                            "https://dummyimage.com/120x120/f2f4f8/333333.png&text=crystal"),
                    createDefault(2L, "沉香", "沉香珠", "#8B5E3C", new BigDecimal("8.0"),
                            "https://dummyimage.com/120x120/8b5e3c/ffffff.png&text=agar"),
                    createDefault(3L, "菩提", "菩提子", "#C9B58F", new BigDecimal("7.0"),
                            "https://dummyimage.com/120x120/c9b58f/333333.png&text=bodhi"),
                    createDefault(4L, "文玩", "文玩珠", "#7D8C6B", new BigDecimal("10.0"),
                            "https://dummyimage.com/120x120/7d8c6b/ffffff.png&text=craft"),
                    createDefault(5L, "配饰", "配饰珠", "#E6B85C", new BigDecimal("5.0"),
                            "https://dummyimage.com/120x120/e6b85c/333333.png&text=orn"),
                    createDefault(6L, "白色系", "白色系珠", "#F7F7F2", new BigDecimal("6.5"),
                            "https://dummyimage.com/120x120/f7f7f2/333333.png&text=white")
            );

            beadConfigRepository.saveAll(defaults);
        };
    }

    /**
     * 功能：创建单条默认珠子配置实体。
     * 参数：id 槽位主键；type 类型；color 色值；size 尺寸；imageUrl 图片地址。
     * 返回：BeadConfigEntity，可直接入库的默认实体。
     */
    private BeadConfigEntity createDefault(Long id, String type, String name, String color, BigDecimal size, String imageUrl) {
        BeadConfigEntity entity = new BeadConfigEntity();
        entity.setId(id);
        entity.setType(type);
        entity.setName(name);
        entity.setColor(color);
        entity.setSize(size);
        entity.setImageUrl(imageUrl);
        entity.setUpdatedAt(Instant.now());
        return entity;
    }
}
