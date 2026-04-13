package com.zhuzi.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.TutorialImageItem;
import com.zhuzi.backend.dto.TutorialRequest;
import com.zhuzi.backend.dto.TutorialResponse;
import com.zhuzi.backend.entity.TutorialEntity;
import com.zhuzi.backend.entity.TutorialStatus;
import com.zhuzi.backend.repository.TutorialRepository;
import com.zhuzi.backend.util.InputSanitizer;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.safety.Safelist;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * 功能：处理教程管理的新增、查询、编辑、删除与安全清洗逻辑。
 * 参数：无。
 * 返回：向后台教程管理控制器提供业务能力。
 */
@Service
public class TutorialAdminService {

    private static final TypeReference<List<TutorialImageItem>> IMAGE_LIST_TYPE = new TypeReference<>() {};

    private final TutorialRepository tutorialRepository;
    private final TutorialImageStorageService tutorialImageStorageService;
    private final ObjectMapper objectMapper;

    public TutorialAdminService(TutorialRepository tutorialRepository,
                                TutorialImageStorageService tutorialImageStorageService,
                                ObjectMapper objectMapper) {
        this.tutorialRepository = tutorialRepository;
        this.tutorialImageStorageService = tutorialImageStorageService;
        this.objectMapper = objectMapper;
    }

    /**
     * 功能：查询全部未删除教程并返回管理台列表。
     * 参数：无。
     * 返回：List<TutorialResponse>，教程列表。
     */
    @Transactional(readOnly = true)
    public List<TutorialResponse> listTutorials() {
        return tutorialRepository.findByDeletedFalseOrderByUpdatedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /**
     * 功能：按编号读取单条教程详情。
     * 参数：id Long，教程编号。
     * 返回：TutorialResponse，教程详情。
     */
    @Transactional(readOnly = true)
    public TutorialResponse getTutorial(Long id) {
        return mapToResponse(findTutorial(id));
    }

    /**
     * 功能：新增一条教程记录。
     * 参数：request TutorialRequest，教程保存请求。
     * 返回：TutorialResponse，新增后的教程详情。
     */
    @Transactional
    public TutorialResponse createTutorial(TutorialRequest request) {
        TutorialEntity entity = new TutorialEntity();
        applyRequest(entity, request);
        return mapToResponse(tutorialRepository.save(entity));
    }

    /**
     * 功能：更新一条已有教程记录。
     * 参数：id Long，教程编号；request TutorialRequest，教程保存请求。
     * 返回：TutorialResponse，更新后的教程详情。
     */
    @Transactional
    public TutorialResponse updateTutorial(Long id, TutorialRequest request) {
        TutorialEntity entity = findTutorial(id);
        applyRequest(entity, request);
        return mapToResponse(tutorialRepository.save(entity));
    }

    /**
     * 功能：逻辑删除指定教程。
     * 参数：id Long，教程编号。
     * 返回：void。
     */
    @Transactional
    public void deleteTutorial(Long id) {
        TutorialEntity entity = findTutorial(id);
        entity.setDeleted(true);
        tutorialRepository.save(entity);
    }

    /**
     * 功能：删除单个教程上传资源文件。
     * 参数：imageUrl String，图片访问地址。
     * 返回：void。
     */
    public void deleteManagedImage(String imageUrl) {
        tutorialImageStorageService.deleteManagedImage(imageUrl);
    }

    /**
     * 功能：将请求数据安全映射到教程实体，并完成 XSS 清洗。
     * 参数：entity TutorialEntity，目标实体；request TutorialRequest，请求体。
     * 返回：void，仅更新实体字段。
     */
    private void applyRequest(TutorialEntity entity, TutorialRequest request) {
        String title = InputSanitizer.sanitizeText(request.title());
        if (title.isBlank()) {
            throw new BusinessException("TUTORIAL_TITLE_REQUIRED", "教程标题不能为空", HttpStatus.BAD_REQUEST);
        }
        String sanitizedHtml = sanitizeTutorialHtml(request.contentHtml());
        List<TutorialImageItem> imageItems = normalizeImageItems(request.images());
        String coverImageUrl = sanitizeImageUrl(request.coverImageUrl());
        if (!coverImageUrl.isBlank() && imageItems.stream().noneMatch(item -> coverImageUrl.equals(item.imageUrl())) && !tutorialImageStorageService.isManagedUrl(coverImageUrl) && !coverImageUrl.startsWith("http://") && !coverImageUrl.startsWith("https://")) {
            throw new BusinessException("TUTORIAL_COVER_INVALID", "封面图地址不合法", HttpStatus.BAD_REQUEST);
        }

        TutorialStatus status = parseStatus(request.status());
        entity.setTitle(title);
        entity.setContentHtml(sanitizedHtml);
        entity.setContentPreview(buildPreviewText(sanitizedHtml));
        entity.setCoverImageUrl(coverImageUrl.isBlank() ? null : coverImageUrl);
        entity.setStatus(status);
        entity.setImageItemsJson(writeImageItems(imageItems));
        entity.setPublishedAt(status == TutorialStatus.PUBLISHED
                ? (entity.getPublishedAt() == null ? Instant.now() : entity.getPublishedAt())
                : null);
    }

    /**
     * 功能：按主键读取有效教程实体。
     * 参数：id Long，教程编号。
     * 返回：TutorialEntity，教程实体。
     */
    private TutorialEntity findTutorial(Long id) {
        return tutorialRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new BusinessException("TUTORIAL_NOT_FOUND", "教程不存在", HttpStatus.NOT_FOUND));
    }

    /**
     * 功能：将实体转换为教程响应对象。
     * 参数：entity TutorialEntity，教程实体。
     * 返回：TutorialResponse，教程响应。
     */
    private TutorialResponse mapToResponse(TutorialEntity entity) {
        return new TutorialResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getContentHtml(),
                entity.getContentPreview(),
                entity.getCoverImageUrl(),
                entity.getStatus().name(),
                readImageItems(entity.getImageItemsJson()),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getPublishedAt()
        );
    }

    /**
     * 功能：使用白名单规则清洗教程 HTML，防止脚本注入。
     * 参数：contentHtml String，原始正文 HTML。
     * 返回：String，清洗后的安全 HTML。
     */
    private String sanitizeTutorialHtml(String contentHtml) {
        Safelist safelist = Safelist.relaxed()
                .addTags("u", "s")
                .addAttributes("a", "target", "rel")
                .addAttributes("img", "loading", "src", "alt", "width", "height", "style")
                .addProtocols("img", "src", "http", "https", "data")
                .preserveRelativeLinks(true);
        Document.OutputSettings outputSettings = new Document.OutputSettings().prettyPrint(false);
        String source = String.valueOf(contentHtml == null ? "" : contentHtml);
        // 重要：Jsoup 处理相对路径需要一个非空的 baseUri 才能触发 preserveRelativeLinks 逻辑
        String cleaned = Jsoup.clean(source, "http://localhost", safelist, outputSettings).trim();
        return cleaned;
    }

    /**
     * 功能：从清洗后的 HTML 中提取预览摘要文本。
     * 参数：contentHtml String，清洗后的正文 HTML。
     * 返回：String，最大 180 字的正文摘要。
     */
    private String buildPreviewText(String contentHtml) {
        String text = InputSanitizer.sanitizeText(Jsoup.parse(String.valueOf(contentHtml)).text());
        if (text.length() <= 180) {
            return text;
        }
        return text.substring(0, 180);
    }

    /**
     * 功能：解析教程状态字符串。
     * 参数：statusText String，状态文本。
     * 返回：TutorialStatus，教程状态枚举。
     */
    private TutorialStatus parseStatus(String statusText) {
        String normalized = String.valueOf(statusText == null ? "" : statusText).trim().toUpperCase(Locale.ROOT);
        try {
            return TutorialStatus.valueOf(normalized);
        } catch (IllegalArgumentException exception) {
            throw new BusinessException("TUTORIAL_STATUS_INVALID", "教程状态仅支持草稿或发布", HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * 功能：标准化教程图片元数据并校验可访问地址。
     * 参数：items List<TutorialImageItem>，原始图片项列表。
     * 返回：List<TutorialImageItem>，排序后的安全图片项列表。
     */
    private List<TutorialImageItem> normalizeImageItems(List<TutorialImageItem> items) {
        List<TutorialImageItem> source = items == null ? List.of() : items;
        List<TutorialImageItem> normalized = new ArrayList<>();
        for (int index = 0; index < source.size(); index += 1) {
            TutorialImageItem item = source.get(index);
            if (item == null) {
                continue;
            }
            String imageUrl = sanitizeImageUrl(item.imageUrl());
            if (imageUrl.isBlank()) {
                continue;
            }
            if (!tutorialImageStorageService.isManagedUrl(imageUrl) && !imageUrl.startsWith("http://") && !imageUrl.startsWith("https://")) {
                throw new BusinessException("TUTORIAL_IMAGE_URL_INVALID", "教程图片地址不合法", HttpStatus.BAD_REQUEST);
            }
            String fileName = InputSanitizer.sanitizeText(item.fileName());
            String contentType = InputSanitizer.sanitizeText(item.contentType());
            normalized.add(new TutorialImageItem(
                    item.sortOrder() == null ? index : item.sortOrder(),
                    fileName,
                    imageUrl,
                    item.fileSize() == null ? 0L : Math.max(item.fileSize(), 0L),
                    contentType
            ));
        }
        normalized.sort(Comparator.comparingInt(item -> item.sortOrder() == null ? 0 : item.sortOrder()));
        List<TutorialImageItem> sorted = new ArrayList<>();
        for (int index = 0; index < normalized.size(); index += 1) {
            TutorialImageItem item = normalized.get(index);
            sorted.add(new TutorialImageItem(index, item.fileName(), item.imageUrl(), item.fileSize(), item.contentType()));
        }
        return sorted;
    }

    /**
     * 功能：规范化单个图片地址文本，过滤危险协议。
     * 参数：imageUrl String，图片地址。
     * 返回：String，规范化后的地址。
     */
    private String sanitizeImageUrl(String imageUrl) {
        String value = String.valueOf(imageUrl == null ? "" : imageUrl).trim();
        String normalized = value.toLowerCase(Locale.ROOT);
        if (normalized.startsWith("javascript:") || normalized.startsWith("data:text/html")) {
            throw new BusinessException("TUTORIAL_IMAGE_URL_INVALID", "图片地址不合法", HttpStatus.BAD_REQUEST);
        }
        return value;
    }

    /**
     * 功能：将图片资源列表序列化为 JSON。
     * 参数：items List<TutorialImageItem>，图片资源列表。
     * 返回：String，序列化后的 JSON 字符串。
     */
    private String writeImageItems(List<TutorialImageItem> items) {
        try {
            return objectMapper.writeValueAsString(items == null ? List.of() : items);
        } catch (JsonProcessingException exception) {
            throw new BusinessException("TUTORIAL_IMAGE_SERIALIZE_FAILED", "教程图片数据保存失败", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * 功能：将图片资源 JSON 反序列化为列表。
     * 参数：json String，图片资源 JSON。
     * 返回：List<TutorialImageItem>，图片资源列表。
     */
    private List<TutorialImageItem> readImageItems(String json) {
        try {
            List<TutorialImageItem> items = objectMapper.readValue(String.valueOf(json == null ? "[]" : json), IMAGE_LIST_TYPE);
            return normalizeImageItems(items);
        } catch (JsonProcessingException exception) {
            throw new BusinessException("TUTORIAL_IMAGE_DESERIALIZE_FAILED", "教程图片数据读取失败", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
