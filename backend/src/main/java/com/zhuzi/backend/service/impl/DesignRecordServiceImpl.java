package com.zhuzi.backend.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.DesignRecordResponse;
import com.zhuzi.backend.dto.DesignSaveRequest;
import com.zhuzi.backend.entity.DesignRecordEntity;
import com.zhuzi.backend.repository.DesignRecordRepository;
import com.zhuzi.backend.service.DesignRecordService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 功能：实现设计记录的保存、查询、最新回显与删除等业务逻辑。
 * 参数：无。
 * 返回：无，通过 Spring 管理为领域服务。
 */
@Service
public class DesignRecordServiceImpl implements DesignRecordService {

    private static final List<String> SUPPORTED_ROUTES = List.of("/", "/sandbox");
    private static final DateTimeFormatter NAME_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy.MM.dd HH:mm")
            .withZone(ZoneId.of("Asia/Shanghai"));

    private final DesignRecordRepository designRecordRepository;
    private final ObjectMapper objectMapper;

    public DesignRecordServiceImpl(DesignRecordRepository designRecordRepository, ObjectMapper objectMapper) {
        this.designRecordRepository = designRecordRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * 功能：保存或覆盖设计记录，并保持与前端现有保存结构兼容。
     * 参数：request 前端提交的设计保存请求。
     * 返回：DesignRecordResponse，保存后的标准设计记录。
     */
    @Override
    @Transactional
    public DesignRecordResponse saveDesign(DesignSaveRequest request) {
        if (request == null) {
            throw new BusinessException("保存请求不能为空");
        }

        List<Map<String, Object>> beads = normalizeBeads(request == null ? null : request.beads());
        if (beads.isEmpty()) {
            throw new BusinessException("设计中暂无珠子，无法保存");
        }

        String route = normalizeRoute(request.route());
        Instant updatedAt = request.updatedAt() == null ? Instant.now() : request.updatedAt();
        List<String> beadNames = normalizeBeadNames(request.beadNames(), beads);
        String routeLabel = StringUtils.hasText(request.routeLabel()) ? request.routeLabel().trim() : defaultRouteLabel(route);
        String designName = StringUtils.hasText(request.designName()) ? request.designName().trim() : buildDefaultDesignName(routeLabel, beadNames, updatedAt);
        String coverImage = StringUtils.hasText(request.coverImage()) ? request.coverImage().trim() : extractCoverImage(beads);
        int beadCount = request.beadCount() != null && request.beadCount() > 0 ? request.beadCount() : beads.size();
        String beadNameSummary = StringUtils.hasText(request.beadNameSummary())
                ? request.beadNameSummary().trim()
                : buildBeadNameSummary(beadNames);
        String normalizedId = normalizeId(request.id());

        DesignRecordEntity entity = designRecordRepository.findById(normalizedId)
                .orElseGet(DesignRecordEntity::new);

        if (!StringUtils.hasText(entity.getId())) {
            entity.setId(normalizedId);
            entity.setCreatedAt(Instant.now());
        }
        entity.setUserId(request.userId() != null ? request.userId() : 0L); // 默认 0 或由 Context 获取
        entity.setRouteKey(route);
        entity.setRouteLabel(routeLabel);
        entity.setDesignName(designName);
        entity.setBeadCount(beadCount);
        entity.setBeadNameSummary(beadNameSummary);
        entity.setCoverImage(coverImage);
        entity.setBeadNamesJson(writeJson(beadNames));
        entity.setBeadsJson(writeJson(beads));
        entity.setIsPublic(request.isPublic() != null && request.isPublic());
        entity.setPurchaseCount(request.purchaseCount() != null ? request.purchaseCount() : (entity.getPurchaseCount() == null ? 0 : entity.getPurchaseCount()));
        entity.setUpdatedAt(updatedAt);

        DesignRecordEntity saved = designRecordRepository.save(entity);
        return toResponse(saved);
    }

    /**
     * 功能：查询全部设计记录并按更新时间倒序返回。
     * 参数：无。
     * 返回：List，全部设计记录列表。
     */
    @Override
    @Transactional(readOnly = true)
    public List<DesignRecordResponse> listDesigns() {
        return designRecordRepository.findAllByOrderByUpdatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * 功能：查询单条设计记录详情。
     * 参数：id 设计记录主键。
     * 返回：DesignRecordResponse，查询到的设计详情。
     */
    @Override
    @Transactional(readOnly = true)
    public DesignRecordResponse getDesign(String id) {
        DesignRecordEntity entity = designRecordRepository.findById(id)
                .orElseThrow(() -> new BusinessException("设计记录不存在"));
        return toResponse(entity);
    }

    /**
     * 功能：查询指定路由最近保存的一条设计记录。
     * 参数：route 路由键。
     * 返回：DesignRecordResponse，最近设计记录；不存在时返回 null。
     */
    @Override
    @Transactional(readOnly = true)
    public DesignRecordResponse getLatestDesign(String route) {
        return designRecordRepository.findFirstByRouteKeyOrderByUpdatedAtDesc(normalizeRoute(route))
                .map(this::toResponse)
                .orElse(null);
    }

    /**
     * 功能：删除指定设计记录。
     * 参数：id 设计记录主键。
     * 返回：void，删除完成后无返回值。
     */
    @Override
    @Transactional
    public void deleteDesign(String id) {
        if (!designRecordRepository.existsById(id)) {
            throw new BusinessException("待删除的设计记录不存在");
        }
        designRecordRepository.deleteById(id);
    }

    /**
     * 功能：切换设计记录的公开状态。
     * 参数：id 设计记录主键。
     * 返回：DesignRecordResponse，更新后的设计记录。
     */
    @Override
    @Transactional
    public DesignRecordResponse togglePublic(String id) {
        DesignRecordEntity entity = designRecordRepository.findById(id)
                .orElseThrow(() -> new BusinessException("设计记录不存在"));
        entity.setIsPublic(!entity.getIsPublic());
        entity.setUpdatedAt(Instant.now());
        DesignRecordEntity saved = designRecordRepository.save(entity);
        return toResponse(saved);
    }

    /**
     * 功能：查询所有公开的设计记录。
     * 参数：无。
     * 返回：List，所有公开的设计记录列表。
     */
    @Override
    @Transactional(readOnly = true)
    public List<DesignRecordResponse> listPublicDesigns() {
        return designRecordRepository.findAllByIsPublicOrderByUpdatedAtDesc(true).stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * 功能：原子递增设计购买数。
     * 参数：id 设计记录主键。
     * 返回：void。
     */
    @Override
    @Transactional
    public void incrementPurchaseCount(String id) {
        if (!designRecordRepository.existsById(id)) {
            throw new BusinessException("设计记录不存在");
        }
        designRecordRepository.incrementPurchaseCount(id);
    }

    /**
     * 功能：将持久化实体转换为前端兼容的响应结构。
     * 参数：entity 设计记录实体。
     * 返回：DesignRecordResponse，标准响应对象。
     */
    private DesignRecordResponse toResponse(DesignRecordEntity entity) {
        return new DesignRecordResponse(
                entity.getId(),
                entity.getUserId(),
                entity.getRouteKey(),
                entity.getRouteLabel(),
                entity.getDesignName(),
                entity.getBeadCount(),
                readStringList(entity.getBeadNamesJson()),
                entity.getBeadNameSummary(),
                entity.getCoverImage(),
                entity.getIsPublic(),
                entity.getPurchaseCount(),
                entity.getUpdatedAt(),
                readObjectList(entity.getBeadsJson())
        );
    }

    /**
     * 功能：规范化设计记录主键，不存在时自动生成。
     * 参数：id 原始主键。
     * 返回：string，可直接入库的设计记录主键。
     */
    private String normalizeId(String id) {
        return StringUtils.hasText(id) ? id.trim() : "design-" + UUID.randomUUID().toString().replace("-", "");
    }

    /**
     * 功能：校验并规范化设计来源路由。
     * 参数：route 原始路由键。
     * 返回：string，允许入库的标准路由键。
     */
    private String normalizeRoute(String route) {
        if (StringUtils.hasText(route) && SUPPORTED_ROUTES.contains(route.trim())) {
            return route.trim();
        }
        return "/";
    }

    /**
     * 功能：规范化珠子数组，避免空列表和 null 元素入库。
     * 参数：beads 原始珠子数组。
     * 返回：List，过滤后的珠子对象列表。
     */
    private List<Map<String, Object>> normalizeBeads(List<Map<String, Object>> beads) {
        if (beads == null) {
            return List.of();
        }
        return beads.stream().filter(item -> item != null && !item.isEmpty()).toList();
    }

    /**
     * 功能：结合请求显式名称与珠子详情，生成稳定的珠子名称列表。
     * 参数：requestNames 请求中的名称列表；beads 珠子对象数组。
     * 返回：List，去重后的珠子名称列表。
     */
    private List<String> normalizeBeadNames(List<String> requestNames, List<Map<String, Object>> beads) {
        List<String> names = new ArrayList<>();
        if (requestNames != null) {
            requestNames.stream().filter(StringUtils::hasText).map(String::trim).distinct().forEach(names::add);
        }
        if (!names.isEmpty()) {
            return names;
        }

        for (Map<String, Object> bead : beads) {
            Object value = bead.get("name");
            if (value instanceof String stringValue && StringUtils.hasText(stringValue)) {
                String normalized = stringValue.trim();
                if (!names.contains(normalized)) {
                    names.add(normalized);
                }
            }
        }
        return names;
    }

    /**
     * 功能：构建默认设计名称，保证前端未传名称时也能稳定落库。
     * 参数：routeLabel 路由展示名；beadNames 珠子名称列表；updatedAt 更新时间。
     * 返回：string，默认设计名称。
     */
    private String buildDefaultDesignName(String routeLabel, List<String> beadNames, Instant updatedAt) {
        if (!beadNames.isEmpty()) {
            return buildBeadNameSummary(beadNames);
        }
        return routeLabel + " - " + NAME_TIME_FORMATTER.format(updatedAt);
    }

    /**
     * 功能：为路由键提供默认中文展示名。
     * 参数：route 路由键。
     * 返回：string，默认展示名。
     */
    private String defaultRouteLabel(String route) {
        return "/sandbox".equals(route) ? "沙盒设计" : "工坊设计";
    }

    /**
     * 功能：根据名称列表生成简洁的珠子名称摘要。
     * 参数：beadNames 珠子名称列表。
     * 返回：string，适用于卡片展示的摘要文本。
     */
    private String buildBeadNameSummary(List<String> beadNames) {
        if (beadNames.isEmpty()) {
            return "暂无珠子";
        }
        if (beadNames.size() <= 4) {
            return String.join("、", beadNames);
        }
        return String.join("、", beadNames.subList(0, 4)) + " 等" + beadNames.size() + "种";
    }

    /**
     * 功能：从珠子数组中提取封面图地址。
     * 参数：beads 珠子对象数组。
     * 返回：string，首张可用珠子图片地址。
     */
    private String extractCoverImage(List<Map<String, Object>> beads) {
        for (Map<String, Object> bead : beads) {
            Object image = bead.get("imageSrc");
            if (image instanceof String imageValue && StringUtils.hasText(imageValue)) {
                return imageValue.trim();
            }
        }
        return "";
    }

    /**
     * 功能：将对象序列化为 JSON 文本。
     * 参数：value 任意可序列化对象。
     * 返回：string，序列化后的 JSON 字符串。
     */
    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new BusinessException("设计数据序列化失败");
        }
    }

    /**
     * 功能：读取字符串数组 JSON 字段。
     * 参数：json JSON 字符串。
     * 返回：List，解析后的字符串数组。
     */
    private List<String> readStringList(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {
            });
        } catch (Exception exception) {
            return List.of();
        }
    }

    /**
     * 功能：读取珠子对象数组 JSON 字段。
     * 参数：json JSON 字符串。
     * 返回：List，解析后的珠子对象数组。
     */
    private List<Map<String, Object>> readObjectList(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {
            });
        } catch (Exception exception) {
            return List.of();
        }
    }
}
