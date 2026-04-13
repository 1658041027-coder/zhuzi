package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.BeadConfigListResponse;
import com.zhuzi.backend.dto.BeadConfigCreateRequest;
import com.zhuzi.backend.dto.BeadConfigRequest;
import com.zhuzi.backend.dto.BeadConfigResponse;
import com.zhuzi.backend.entity.BeadConfigEntity;
import com.zhuzi.backend.repository.BeadConfigRepository;
import com.zhuzi.backend.service.BeadConfigService;
import com.zhuzi.backend.service.BeadImageStorageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.nio.file.Path;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 功能：实现珠子配置列表查询、单条更新、国际化消息生成与图片地址校验。
 * 参数：无。
 * 返回：无，通过 Spring 管理为业务服务。
 */
@Service
public class BeadConfigServiceImpl implements BeadConfigService {

    private static final BigDecimal MIN_SIZE = new BigDecimal("0.10");
    private static final BigDecimal MAX_SIZE = new BigDecimal("99.90");
    private static final long MIN_SLOT_ID = 1L;
    private static final long MAX_SLOT_ID = 6L;

    private final BeadConfigRepository beadConfigRepository;
    private final BeadImageStorageService beadImageStorageService;
    private final HttpClient httpClient;

    public BeadConfigServiceImpl(BeadConfigRepository beadConfigRepository,
                                 BeadImageStorageService beadImageStorageService) {
        this.beadConfigRepository = beadConfigRepository;
        this.beadImageStorageService = beadImageStorageService;
        this.httpClient = HttpClient.newBuilder()
                .followRedirects(HttpClient.Redirect.NORMAL)
                .connectTimeout(Duration.ofSeconds(2))
                .build();
    }

    /**
     * 功能：按固定槽位顺序返回珠子配置与国际化消息包。
     * 参数：无。
     * 返回：BeadConfigListResponse，包含配置列表与 zh/en 消息映射。
     */
    @Override
    @Transactional(readOnly = true)
    public BeadConfigListResponse listConfigs() {
        List<BeadConfigResponse> items = beadConfigRepository.findAllByOrderByIdAsc().stream()
                .map(this::toResponse)
                .toList();
        return new BeadConfigListResponse(items, buildMessages());
    }

    /**
     * 功能：新增指定槽位的珠子配置，确保固定槽位不可重复占用。
     * 参数：request 新增请求体。
     * 返回：BeadConfigResponse，新增后的标准响应。
     */
    @Override
    @Transactional
    public BeadConfigResponse createConfig(BeadConfigCreateRequest request) {
        if (request == null) {
            throw new BusinessException("珠子配置请求不能为空");
        }

        Long slotId = normalizeSlotId(request.getSlotId());
        if (beadConfigRepository.existsById(slotId)) {
            throw new BusinessException("该槽位已存在珠子配置，请勿重复新增");
        }

        BeadConfigEntity entity = new BeadConfigEntity();
        entity.setId(slotId);
        applyConfigFields(
                entity,
                request.getType(),
                request.getName(),
                request.getColor(),
                request.getPrice(),
                request.getSequence(),
                request.getSize(),
                request.getImageUrl()
        );
        return toResponse(beadConfigRepository.save(entity));
    }

    /**
     * 功能：更新指定珠子配置并执行字段与图片地址校验。
     * 参数：id 珠子配置主键；request 更新请求体。
     * 返回：BeadConfigResponse，更新后的标准响应。
     */
    @Override
    @Transactional
    public BeadConfigResponse updateConfig(Long id, BeadConfigRequest request) {
        Long slotId = normalizeSlotId(id);
        if (request == null) {
            throw new BusinessException("珠子配置请求不能为空");
        }

        BeadConfigEntity entity = beadConfigRepository.findById(slotId)
                .orElseThrow(() -> new BusinessException("珠子配置不存在"));

        applyConfigFields(entity, request.getType(), request.getName(), request.getColor(), request.getPrice(), request.getSequence(), request.getSize(), request.getImageUrl());
        return toResponse(beadConfigRepository.save(entity));
    }

    /**
     * 功能：删除指定槽位的珠子配置。
     * 参数：id 配置主键。
     * 返回：void，仅执行删除操作。
     */
    @Override
    @Transactional
    public void deleteConfig(Long id) {
        Long slotId = normalizeSlotId(id);
        BeadConfigEntity entity = beadConfigRepository.findById(slotId)
                .orElseThrow(() -> new BusinessException("珠子配置不存在"));
        beadConfigRepository.delete(entity);
    }

    /**
     * 功能：将实体对象转换为统一响应结构，并附带中英文映射。
     * 参数：entity 珠子配置实体。
     * 返回：BeadConfigResponse，标准配置响应对象。
     */
    private BeadConfigResponse toResponse(BeadConfigEntity entity) {
        return new BeadConfigResponse(
                entity.getId(),
                entity.getType(),
                entity.getName(),
                entity.getColor(),
                entity.getPrice(),
                entity.getSequence(),
                entity.getSize().setScale(1, RoundingMode.HALF_UP),
                entity.getImageUrl(),
                entity.getUpdatedAt(),
                Map.of(
                        "zh", entity.getType(),
                        "en", translateType(entity.getType())
                )
        );
    }

    /**
     * 功能：统一对珠子配置实体应用字段校验和赋值。
     * 参数：entity 目标实体；type 类型；name 名字；color 色系；price 价格；sequence 序列；size 尺寸；imageUrl 图片地址。
     * 返回：void，仅更新目标实体字段。
     */
    private void applyConfigFields(BeadConfigEntity entity, String type, String name, String color, BigDecimal price, Integer sequence, BigDecimal size, String imageUrl) {
        entity.setType(normalizeRequiredText(type, "类型", 50));
        entity.setName(normalizeRequiredText(name, "名字", 80));
        entity.setColor(normalizeRequiredText(color, "色系", 30));
        entity.setPrice(price != null ? price : BigDecimal.ZERO);
        entity.setSequence(sequence != null ? sequence : 0);
        entity.setSize(normalizeSize(size));
        entity.setImageUrl(normalizeImageUrl(imageUrl));
        entity.setUpdatedAt(Instant.now());
    }

    /**
     * 功能：校验固定槽位主键范围，仅允许 1 到 6 的页面槽位。
     * 参数：id 原始槽位主键。
     * 返回：Long，合法的槽位主键。
     */
    private Long normalizeSlotId(Long id) {
        if (id == null || id < MIN_SLOT_ID || id > MAX_SLOT_ID) {
            throw new BusinessException("珠子槽位仅支持 1 到 6");
        }
        return id;
    }

    /**
     * 功能：校验必填文本字段并执行长度控制。
     * 参数：value 原始值；fieldName 字段名；maxLength 最大长度。
     * 返回：string，去空格后的合法文本。
     */
    private String normalizeRequiredText(String value, String fieldName, int maxLength) {
        if (!StringUtils.hasText(value)) {
            throw new BusinessException(fieldName + "不能为空");
        }
        String normalized = value.trim();
        if (normalized.length() > maxLength) {
            throw new BusinessException(fieldName + "长度不能超过 " + maxLength + " 个字符");
        }
        return normalized;
    }

    /**
     * 功能：校验尺寸是否为规定范围内的正数，并统一保留一位小数。
     * 参数：size 原始尺寸值。
     * 返回：BigDecimal，格式化后的尺寸值。
     */
    private BigDecimal normalizeSize(BigDecimal size) {
        if (size == null) {
            throw new BusinessException("尺寸不能为空");
        }
        if (size.compareTo(MIN_SIZE) < 0 || size.compareTo(MAX_SIZE) > 0) {
            throw new BusinessException("尺寸需为 0.1mm 到 99.9mm 的正数");
        }
        return size.setScale(1, RoundingMode.HALF_UP);
    }

    /**
     * 功能：校验图片地址是否合法且资源可访问。
     * 参数：imageUrl 原始图片地址。
     * 返回：string，通过校验的标准图片地址。
     */
    private String normalizeImageUrl(String imageUrl) {
        if (!StringUtils.hasText(imageUrl)) {
            throw new BusinessException("图片地址不能为空");
        }

        String normalized = imageUrl.trim();
        if (beadImageStorageService.isManagedUploadUrl(normalized)) {
            Path storedPath = beadImageStorageService.resolveStoredPath(normalized);
            if (!Files.exists(storedPath)) {
                throw new BusinessException("上传图片不存在，请重新上传");
            }
            return normalized;
        }

        URI uri;
        try {
            uri = URI.create(normalized);
        } catch (Exception exception) {
            throw new BusinessException("图片地址格式不合法");
        }

        String scheme = uri.getScheme();
        if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
            throw new BusinessException("图片地址仅支持 http 或 https");
        }

        if (!isRemoteImageAccessible(uri)) {
            throw new BusinessException("图片地址无法访问或文件不存在");
        }

        return normalized;
    }

    /**
     * 功能：通过 HEAD/GET 请求检查远程图片资源是否可访问。
     * 参数：uri 远程资源地址。
     * 返回：boolean，资源可访问时返回 true。
     */
    private boolean isRemoteImageAccessible(URI uri) {
        try {
            HttpRequest headRequest = HttpRequest.newBuilder(uri)
                    .method("HEAD", HttpRequest.BodyPublishers.noBody())
                    .timeout(Duration.ofSeconds(3))
                    .build();
            HttpResponse<Void> headResponse = httpClient.send(headRequest, HttpResponse.BodyHandlers.discarding());
            if (headResponse.statusCode() >= 200 && headResponse.statusCode() < 400) {
                return true;
            }
        } catch (Exception ignored) {
            // 部分 CDN 不支持 HEAD，继续降级使用 GET
        }

        try {
            HttpRequest getRequest = HttpRequest.newBuilder(uri)
                    .GET()
                    .timeout(Duration.ofSeconds(3))
                    .build();
            HttpResponse<Void> getResponse = httpClient.send(getRequest, HttpResponse.BodyHandlers.discarding());
            return getResponse.statusCode() >= 200 && getResponse.statusCode() < 400;
        } catch (Exception exception) {
            return false;
        }
    }

    /**
     * 功能：构建默认中英文消息包，供 H5 首屏失败提示与按钮文案使用。
     * 参数：无。
     * 返回：Map，按语言分组的消息字典。
     */
    private Map<String, Map<String, String>> buildMessages() {
        Map<String, Map<String, String>> messages = new LinkedHashMap<>();
        messages.put("zh", Map.of(
                "networkError", "网络异常，请稍后重试",
                "retry", "刷新重试",
                "sizeUnit", "mm"
        ));
        messages.put("en", Map.of(
                "networkError", "Network error, please try again later",
                "retry", "Retry",
                "sizeUnit", "mm"
        ));
        return messages;
    }

    /**
     * 功能：将默认中文类型名称翻译为英文显示文案。
     * 参数：type 中文类型名称。
     * 返回：string，对应的英文文案。
     */
    private String translateType(String type) {
        return switch (type) {
            case "水晶" -> "Crystal";
            case "沉香" -> "Agarwood";
            case "菩提" -> "Bodhi";
            case "文玩" -> "Collectible";
            case "配饰" -> "Accessory";
            case "白色系" -> "White Series";
            case "绿色系" -> "Green Series";
            case "紫色系" -> "Purple Series";
            default -> type;
        };
    }
}
