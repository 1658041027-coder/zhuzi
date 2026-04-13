package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.BeadCategoryListResponse;
import com.zhuzi.backend.dto.BeadCategoryRequest;
import com.zhuzi.backend.dto.BeadCategoryResponse;
import com.zhuzi.backend.entity.BeadCategoryEntity;
import com.zhuzi.backend.repository.BeadCategoryRepository;
import com.zhuzi.backend.service.BeadCategoryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * 功能：实现后台珠子分类管理的核心业务逻辑。
 * 参数：beadCategoryRepository 珠子分类仓库。
 * 返回：无，由 Spring 容器托管服务实例。
 */
@Service
public class BeadCategoryServiceImpl implements BeadCategoryService {

    private static final String KIND_TYPE = "TYPE";
    private static final String KIND_COLOR = "COLOR";

    private final BeadCategoryRepository beadCategoryRepository;

    /**
     * 功能：注入珠子分类仓库依赖。
     * 参数：beadCategoryRepository 珠子分类仓库。
     * 返回：无。
     */
    public BeadCategoryServiceImpl(BeadCategoryRepository beadCategoryRepository) {
        this.beadCategoryRepository = beadCategoryRepository;
    }

    /**
     * 功能：查询全部珠子分类列表。
     * 参数：无。
     * 返回：BeadCategoryListResponse，排序后的分类响应。
     */
    @Override
    @Transactional(readOnly = true)
    public BeadCategoryListResponse listCategories() {
        return new BeadCategoryListResponse(
                beadCategoryRepository.findAllByOrderByCategoryKindAscSortOrderAscIdAsc()
                        .stream()
                        .map(this::toResponse)
                        .toList()
        );
    }

    /**
     * 功能：新增珠子分类并执行名称、类型和排序校验。
     * 参数：request 新增请求。
     * 返回：BeadCategoryResponse，新增后的分类信息。
     */
    @Override
    @Transactional
    public BeadCategoryResponse createCategory(BeadCategoryRequest request) {
        String categoryKind = normalizeKind(request.categoryKind());
        String name = normalizeName(request.name());
        Integer sortOrder = normalizeSortOrder(request.sortOrder());
        validateDuplicate(categoryKind, name, null);

        Instant now = Instant.now();
        BeadCategoryEntity entity = new BeadCategoryEntity();
        entity.setCategoryKind(categoryKind);
        entity.setName(name);
        entity.setSortOrder(sortOrder);
        entity.setEnabled(request.enabled() == null || request.enabled());
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        return toResponse(beadCategoryRepository.save(entity));
    }

    /**
     * 功能：更新指定主键的珠子分类并执行完整校验。
     * 参数：id 分类主键；request 更新请求。
     * 返回：BeadCategoryResponse，更新后的分类信息。
     */
    @Override
    @Transactional
    public BeadCategoryResponse updateCategory(Long id, BeadCategoryRequest request) {
        BeadCategoryEntity entity = beadCategoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("珠子分类不存在"));

        String categoryKind = normalizeKind(request.categoryKind());
        String name = normalizeName(request.name());
        Integer sortOrder = normalizeSortOrder(request.sortOrder());
        validateDuplicate(categoryKind, name, id);

        entity.setCategoryKind(categoryKind);
        entity.setName(name);
        entity.setSortOrder(sortOrder);
        entity.setEnabled(request.enabled() == null || request.enabled());
        entity.setUpdatedAt(Instant.now());
        return toResponse(beadCategoryRepository.save(entity));
    }

    /**
     * 功能：删除指定主键的珠子分类。
     * 参数：id 分类主键。
     * 返回：void，仅执行删除操作。
     */
    @Override
    @Transactional
    public void deleteCategory(Long id) {
        BeadCategoryEntity entity = beadCategoryRepository.findById(id)
                .orElseThrow(() -> new BusinessException("珠子分类不存在"));
        beadCategoryRepository.delete(entity);
    }

    /**
     * 功能：将实体转换为接口响应结构。
     * 参数：entity 珠子分类实体。
     * 返回：BeadCategoryResponse，序列化后的响应对象。
     */
    private BeadCategoryResponse toResponse(BeadCategoryEntity entity) {
        return new BeadCategoryResponse(
                entity.getId(),
                entity.getCategoryKind(),
                entity.getName(),
                entity.getSortOrder(),
                entity.getEnabled(),
                entity.getUpdatedAt()
        );
    }

    /**
     * 功能：校验分类类型是否合法，只允许类型和色系两类。
     * 参数：categoryKind 原始分类类型。
     * 返回：String，标准化后的分类类型。
     */
    private String normalizeKind(String categoryKind) {
        String normalized = String.valueOf(categoryKind == null ? "" : categoryKind).trim().toUpperCase();
        if (KIND_TYPE.equals(normalized) || KIND_COLOR.equals(normalized)) {
            return normalized;
        }
        throw new BusinessException("分类类型仅支持 TYPE 或 COLOR");
    }

    /**
     * 功能：校验分类名称非空且长度合法。
     * 参数：name 原始分类名称。
     * 返回：String，标准化后的分类名称。
     */
    private String normalizeName(String name) {
        String normalized = String.valueOf(name == null ? "" : name).trim();
        if (normalized.isEmpty()) {
            throw new BusinessException("分类名称不能为空");
        }
        if (normalized.length() > 50) {
            throw new BusinessException("分类名称长度不能超过 50 个字符");
        }
        return normalized;
    }

    /**
     * 功能：校验排序值处于合理范围内。
     * 参数：sortOrder 原始排序值。
     * 返回：Integer，规范化后的排序值。
     */
    private Integer normalizeSortOrder(Integer sortOrder) {
        int normalized = sortOrder == null ? 0 : sortOrder;
        if (normalized < 0 || normalized > 9999) {
            throw new BusinessException("排序值需在 0 到 9999 之间");
        }
        return normalized;
    }

    /**
     * 功能：校验同类型下分类名称不可重复。
     * 参数：categoryKind 分类类型；name 分类名称；id 当前主键，可为空。
     * 返回：void，校验失败时抛出业务异常。
     */
    private void validateDuplicate(String categoryKind, String name, Long id) {
        boolean duplicate = id == null
                ? beadCategoryRepository.existsByCategoryKindAndName(categoryKind, name)
                : beadCategoryRepository.existsByCategoryKindAndNameAndIdNot(categoryKind, name, id);
        if (duplicate) {
            throw new BusinessException("同一分类类型下名称不能重复");
        }
    }
}
