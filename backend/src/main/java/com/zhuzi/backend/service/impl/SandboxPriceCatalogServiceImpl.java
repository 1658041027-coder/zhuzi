package com.zhuzi.backend.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.SandboxPriceCatalogItemRequest;
import com.zhuzi.backend.dto.SandboxPriceCatalogItemResponse;
import com.zhuzi.backend.entity.SandboxPriceCatalogEntity;
import com.zhuzi.backend.repository.SandboxPriceCatalogRepository;
import com.zhuzi.backend.service.SandboxPriceCatalogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.List;

/**
 * 功能：实现沙盒价格表的读取与整体替换业务逻辑。
 * 参数：无。
 * 返回：无，通过 Spring 管理为领域服务。
 */
@Service
public class SandboxPriceCatalogServiceImpl implements SandboxPriceCatalogService {

    private final SandboxPriceCatalogRepository sandboxPriceCatalogRepository;
    private final ObjectMapper objectMapper;

    public SandboxPriceCatalogServiceImpl(SandboxPriceCatalogRepository sandboxPriceCatalogRepository, ObjectMapper objectMapper) {
        this.sandboxPriceCatalogRepository = sandboxPriceCatalogRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * 功能：查询前台可见的启用价格表。
     * 参数：无。
     * 返回：List，启用价格条目列表。
     */
    @Override
    @Transactional(readOnly = true)
    public List<SandboxPriceCatalogItemResponse> listEnabledCatalog() {
        return sandboxPriceCatalogRepository.findByEnabledOrderByCodeAsc(Boolean.TRUE).stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * 功能：查询后台维护视角下的全部价格条目。
     * 参数：无。
     * 返回：List，全部价格条目列表。
     */
    @Override
    @Transactional(readOnly = true)
    public List<SandboxPriceCatalogItemResponse> listAllCatalog() {
        return sandboxPriceCatalogRepository.findAllByOrderByCodeAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * 功能：用新的价格表快照替换数据库中的全部条目。
     * 参数：requests 最新价格条目列表。
     * 返回：List，持久化完成后的全部价格条目列表。
     */
    @Override
    @Transactional
    public List<SandboxPriceCatalogItemResponse> replaceCatalog(List<SandboxPriceCatalogItemRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            throw new BusinessException("价格表内容不能为空");
        }

        sandboxPriceCatalogRepository.deleteAllInBatch();

        List<SandboxPriceCatalogEntity> entities = requests.stream()
                .map(this::toEntity)
                .toList();

        List<SandboxPriceCatalogEntity> saved = sandboxPriceCatalogRepository.saveAll(entities);
        return saved.stream().map(this::toResponse).toList();
    }

    /**
     * 功能：将价格表请求模型转换为持久化实体。
     * 参数：request 价格条目请求对象。
     * 返回：SandboxPriceCatalogEntity，可直接入库的实体对象。
     */
    private SandboxPriceCatalogEntity toEntity(SandboxPriceCatalogItemRequest request) {
        SandboxPriceCatalogEntity entity = new SandboxPriceCatalogEntity();
        entity.setCode(request.code().trim());
        entity.setName(request.name().trim());
        entity.setAliasesJson(writeJson(request.aliases() == null ? List.of() : request.aliases().stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .distinct()
                .toList()));
        entity.setUnitPriceYuan(request.unitPriceYuan());
        entity.setEnabled(request.enabled() == null ? Boolean.TRUE : request.enabled());
        entity.setUpdatedAt(Instant.now());
        return entity;
    }

    /**
     * 功能：将持久化实体转换为对外响应模型。
     * 参数：entity 价格条目实体。
     * 返回：SandboxPriceCatalogItemResponse，标准响应对象。
     */
    private SandboxPriceCatalogItemResponse toResponse(SandboxPriceCatalogEntity entity) {
        return new SandboxPriceCatalogItemResponse(
                entity.getId(),
                entity.getCode(),
                entity.getName(),
                readAliases(entity.getAliasesJson()),
                entity.getUnitPriceYuan(),
                entity.getEnabled()
        );
    }

    /**
     * 功能：将别名列表序列化为 JSON 文本。
     * 参数：aliases 别名列表。
     * 返回：string，序列化后的 JSON 字符串。
     */
    private String writeJson(List<String> aliases) {
        try {
            return objectMapper.writeValueAsString(aliases);
        } catch (JsonProcessingException exception) {
            throw new BusinessException("价格表别名序列化失败");
        }
    }

    /**
     * 功能：将别名 JSON 文本解析为字符串列表。
     * 参数：json JSON 字符串。
     * 返回：List，解析后的别名列表。
     */
    private List<String> readAliases(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {
            });
        } catch (Exception exception) {
            return List.of();
        }
    }
}
