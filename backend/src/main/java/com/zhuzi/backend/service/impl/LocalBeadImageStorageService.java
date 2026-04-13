package com.zhuzi.backend.service.impl;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.service.BeadImageStorageService;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.AlphaComposite;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Ellipse2D;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;

/**
 * 功能：将珠子图片保存到本地目录，并统一输出圆形 PNG 资源。
 * 参数：无。
 * 返回：无，由 Spring 容器托管图片存储服务。
 */
@Service
public class LocalBeadImageStorageService implements BeadImageStorageService {

    private static final String PUBLIC_PREFIX = "/uploads/beads/";
    private static final int OUTPUT_SIZE = 256;

    private final Path storageRoot;

    /**
     * 功能：初始化本地图片存储根目录。
     * 参数：无。
     * 返回：无。
     */
    public LocalBeadImageStorageService() {
        Path rootPath = Paths.get(System.getProperty("user.dir")).toAbsolutePath().normalize();
        Path backendUploadPath = rootPath.resolve("backend").resolve("upload-data");
        Path rootUploadPath = rootPath.resolve("upload-data");
        
        Path uploadPath;
        if (java.nio.file.Files.exists(backendUploadPath)) {
            uploadPath = backendUploadPath;
        } else {
            uploadPath = rootUploadPath;
        }
        this.storageRoot = uploadPath.resolve("beads");
    }

    /**
     * 功能：保存上传图片并生成圆形透明背景 PNG。
     * 参数：file 上传图片文件。
     * 返回：String，上传后的访问地址。
     */
    @Override
    public String store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("请先选择图片文件");
        }

        String contentType = String.valueOf(file.getContentType()).toLowerCase(Locale.ROOT);
        if (!contentType.startsWith("image/")) {
            throw new BusinessException("仅支持上传图片文件");
        }

        try {
            Files.createDirectories(storageRoot);
            BufferedImage croppedImage = buildCircularPng(file);
            String fileName = UUID.randomUUID().toString().replace("-", "") + ".png";
            Path targetPath = storageRoot.resolve(fileName).normalize();
            ImageIO.write(croppedImage, "png", targetPath.toFile());
            return PUBLIC_PREFIX + fileName;
        } catch (IOException exception) {
            throw new BusinessException("图片上传失败，请稍后重试");
        }
    }

    /**
     * 功能：保存原始容器图片（不进行圆形裁剪和格式转换）并返回可访问地址。
     * 参数：file 上传的图片文件。
     * 返回：String，上传后的访问地址。
     */
    @Override
    public String storeOriginal(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("请先选择图片文件");
        }

        String contentType = String.valueOf(file.getContentType()).toLowerCase(Locale.ROOT);
        if (!contentType.startsWith("image/")) {
            throw new BusinessException("仅支持上传图片文件");
        }

        try {
            Files.createDirectories(storageRoot);
            String originalFilename = file.getOriginalFilename();
            String extension = ".png";
            if (originalFilename != null && originalFilename.lastIndexOf(".") > 0) {
                extension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String fileName = UUID.randomUUID().toString().replace("-", "") + extension;
            Path targetPath = storageRoot.resolve(fileName).normalize();
            file.transferTo(targetPath.toFile());
            return PUBLIC_PREFIX + fileName;
        } catch (IOException exception) {
            throw new BusinessException("图片上传失败，请稍后重试");
        }
    }

    /**
     * 功能：判断图片地址是否为当前后台管理的上传资源。
     * 参数：imageUrl 图片地址。
     * 返回：boolean，属于本地上传资源返回 true。
     */
    @Override
    public boolean isManagedUploadUrl(String imageUrl) {
        return StringUtils.hasText(imageUrl) && imageUrl.trim().startsWith(PUBLIC_PREFIX);
    }

    /**
     * 功能：将后台托管图片地址映射为磁盘文件路径。
     * 参数：imageUrl 图片访问地址。
     * 返回：Path，对应的磁盘路径。
     */
    @Override
    public Path resolveStoredPath(String imageUrl) {
        String normalized = String.valueOf(imageUrl == null ? "" : imageUrl).trim();
        String relative = normalized.replace(PUBLIC_PREFIX, "");
        return storageRoot.resolve(relative).normalize();
    }

    /**
     * 功能：读取上传图片并裁剪为圆形 PNG 输出。
     * 参数：file 上传的图片文件。
     * 返回：BufferedImage，圆形透明背景图片。
     */
    private BufferedImage buildCircularPng(MultipartFile file) throws IOException {
        try (InputStream inputStream = file.getInputStream()) {
            BufferedImage source = ImageIO.read(inputStream);
            if (source == null) {
                throw new BusinessException("图片格式无法识别");
            }

            int squareSize = Math.min(source.getWidth(), source.getHeight());
            int srcX = (source.getWidth() - squareSize) / 2;
            int srcY = (source.getHeight() - squareSize) / 2;
            BufferedImage output = new BufferedImage(OUTPUT_SIZE, OUTPUT_SIZE, BufferedImage.TYPE_INT_ARGB);
            Graphics2D graphics = output.createGraphics();
            graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            graphics.setComposite(AlphaComposite.Clear);
            graphics.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
            graphics.setComposite(AlphaComposite.Src);
            graphics.setClip(new Ellipse2D.Double(0, 0, OUTPUT_SIZE, OUTPUT_SIZE));
            graphics.drawImage(
                    source,
                    0,
                    0,
                    OUTPUT_SIZE,
                    OUTPUT_SIZE,
                    srcX,
                    srcY,
                    srcX + squareSize,
                    srcY + squareSize,
                    null
            );
            graphics.dispose();
            return output;
        }
    }
}
