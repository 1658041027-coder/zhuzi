package com.zhuzi.backend.service;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.TutorialImageItem;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * 功能：处理教程图片的压缩、存储、访问路径生成与文件删除。
 * 参数：无。
 * 返回：向教程管理模块提供图片文件管理能力。
 */
@Service
public class TutorialImageStorageService {

    private static final long MAX_UPLOAD_SIZE = 8L * 1024L * 1024L;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
    );

    private final Path storageRoot;

    public TutorialImageStorageService() {
        Path rootPath = Paths.get(System.getProperty("user.dir")).toAbsolutePath().normalize();
        Path backendUploadPath = rootPath.resolve("backend").resolve("upload-data");
        Path rootUploadPath = rootPath.resolve("upload-data");

        Path uploadPath;
        if (java.nio.file.Files.exists(backendUploadPath)) {
            uploadPath = backendUploadPath;
        } else {
            uploadPath = rootUploadPath;
        }
        this.storageRoot = uploadPath.resolve("tutorials").toAbsolutePath().normalize();
    }

    /**
     * 功能：保存多张教程图片并返回资源元数据列表。
     * 参数：files MultipartFile[]，上传的图片数组。
     * 返回：List<TutorialImageItem>，上传成功后的图片资源列表。
     */
    public List<TutorialImageItem> storeImages(MultipartFile[] files) {
        if (files == null || files.length == 0) {
            throw new BusinessException("TUTORIAL_IMAGE_REQUIRED", "请先选择要上传的图片", HttpStatus.BAD_REQUEST);
        }
        List<TutorialImageItem> results = new ArrayList<>();
        for (int index = 0; index < files.length; index += 1) {
            results.add(storeSingleImage(files[index], index));
        }
        return results;
    }

    /**
     * 功能：删除后台托管的教程图片文件。
     * 参数：imageUrl String，图片访问地址。
     * 返回：void。
     */
    public void deleteManagedImage(String imageUrl) {
        Path resolved = resolveManagedPath(imageUrl);
        try {
            Files.deleteIfExists(resolved);
        } catch (IOException exception) {
            throw new BusinessException("TUTORIAL_IMAGE_DELETE_FAILED", "图片删除失败，请稍后重试", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * 功能：判断图片地址是否属于教程模块托管的上传资源。
     * 参数：imageUrl String，图片访问地址。
     * 返回：boolean，属于教程上传资源返回 true。
     */
    public boolean isManagedUrl(String imageUrl) {
        return imageUrl != null && imageUrl.startsWith("/uploads/tutorials/");
    }

    /**
     * 功能：将教程图片地址解析为本地文件路径。
     * 参数：imageUrl String，图片访问地址。
     * 返回：Path，对应的本地文件路径。
     */
    public Path resolveManagedPath(String imageUrl) {
        if (!isManagedUrl(imageUrl)) {
            throw new BusinessException("TUTORIAL_IMAGE_URL_INVALID", "图片地址不属于教程管理上传资源", HttpStatus.BAD_REQUEST);
        }
        String relative = imageUrl.substring("/uploads/tutorials/".length()).replace("/", java.io.File.separator);
        return storageRoot.resolve(relative).normalize();
    }

    /**
     * 功能：保存单张图片并压缩为适合教程正文展示的尺寸。
     * 参数：file MultipartFile，上传文件；sortOrder int，上传顺序。
     * 返回：TutorialImageItem，图片资源元数据。
     */
    private TutorialImageItem storeSingleImage(MultipartFile file, int sortOrder) {
        validateImageFile(file);
        String contentType = normalizeContentType(file.getContentType());
        String extension = resolveExtension(contentType);
        String yearMonth = java.time.format.DateTimeFormatter.ofPattern("yyyyMM").withZone(java.time.ZoneId.systemDefault()).format(Instant.now());
        String fileName = UUID.randomUUID().toString().replace("-", "") + extension;
        Path folder = storageRoot.resolve(yearMonth);
        Path targetPath = folder.resolve(fileName);
        try {
            Files.createDirectories(folder);
            BufferedImage source = ImageIO.read(file.getInputStream());
            if (source == null) {
                throw new BusinessException("TUTORIAL_IMAGE_INVALID", "图片文件已损坏或无法识别", HttpStatus.BAD_REQUEST);
            }
            if ("image/webp".equals(contentType)) {
                Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            } else {
                Thumbnails.of(source)
                        .size(1600, 1600)
                        .outputQuality(0.85)
                        .toFile(targetPath.toFile());
            }
            long size = Files.size(targetPath);
            return new TutorialImageItem(sortOrder, file.getOriginalFilename(), "/uploads/tutorials/" + yearMonth + "/" + fileName, size, contentType);
        } catch (BusinessException exception) {
            throw exception;
        } catch (IOException exception) {
            throw new BusinessException("TUTORIAL_IMAGE_SAVE_FAILED", "教程图片保存失败，请稍后重试", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * 功能：校验教程图片的存在性、大小与 MIME 类型。
     * 参数：file MultipartFile，上传文件。
     * 返回：void，校验失败时抛出业务异常。
     */
    private void validateImageFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("TUTORIAL_IMAGE_REQUIRED", "请先选择要上传的图片", HttpStatus.BAD_REQUEST);
        }
        if (file.getSize() > MAX_UPLOAD_SIZE) {
            throw new BusinessException("TUTORIAL_IMAGE_TOO_LARGE", "单张教程图片不能超过 8MB", HttpStatus.PAYLOAD_TOO_LARGE);
        }
        String contentType = normalizeContentType(file.getContentType());
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BusinessException("TUTORIAL_IMAGE_TYPE_INVALID", "仅支持 JPG、PNG、WebP 格式图片", HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * 功能：规范化上传文件的 MIME 类型文本。
     * 参数：contentType String，原始 MIME 类型。
     * 返回：String，规范化后的 MIME 类型。
     */
    private String normalizeContentType(String contentType) {
        return String.valueOf(contentType == null ? "" : contentType).trim().toLowerCase(Locale.ROOT);
    }

    /**
     * 功能：根据 MIME 类型解析文件后缀名。
     * 参数：contentType String，规范化后的 MIME 类型。
     * 返回：String，文件后缀名。
     */
    private String resolveExtension(String contentType) {
        return switch (contentType) {
            case "image/jpeg", "image/jpg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new BusinessException("TUTORIAL_IMAGE_TYPE_INVALID", "仅支持 JPG、PNG、WebP 格式图片", HttpStatus.BAD_REQUEST);
        };
    }
}
