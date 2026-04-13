package com.zhuzi.backend.service;

import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;

/**
 * 功能：定义珠子图片上传、访问路径解析与本地文件校验能力。
 * 参数：无。
 * 返回：无，由具体实现类完成图片存储逻辑。
 */
public interface BeadImageStorageService {

    /**
     * 功能：保存上传后的珠子图片并返回可访问地址。
     * 参数：file 上传的图片文件。
     * 返回：String，上传成功后的图片访问地址。
     */
    String store(MultipartFile file);

    /**
     * 功能：保存原始容器图片（不进行圆形裁剪和格式转换）并返回可访问地址。
     * 参数：file 上传的图片文件。
     * 返回：String，上传成功后的图片访问地址。
     */
    String storeOriginal(MultipartFile file);

    /**
     * 功能：判断图片地址是否属于后台托管的本地上传资源。
     * 参数：imageUrl 图片访问地址。
     * 返回：boolean，属于本地上传资源返回 true。
     */
    boolean isManagedUploadUrl(String imageUrl);

    /**
     * 功能：将后台托管的图片地址解析为本地文件路径。
     * 参数：imageUrl 图片访问地址。
     * 返回：Path，对应的本地文件路径。
     */
    Path resolveStoredPath(String imageUrl);
}
