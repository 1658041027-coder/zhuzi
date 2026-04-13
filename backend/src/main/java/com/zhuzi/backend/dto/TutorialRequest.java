package com.zhuzi.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * 功能：承接后台教程新增与编辑请求。
 * 参数：由管理员提交教程标题、正文、封面、状态和图片资源列表。
 * 返回：无，作为请求 DTO 使用。
 */
public record TutorialRequest(
        @NotBlank(message = "教程标题不能为空")
        @Size(max = 120, message = "教程标题最长120个字符")
        String title,

        String contentHtml,

        @Size(max = 500, message = "封面图地址过长")
        String coverImageUrl,

        @NotBlank(message = "教程状态不能为空")
        String status,

        List<TutorialImageItem> images
) {
}
