package com.zhuzi.backend.dto;

import java.util.List;
import java.util.Map;

/**
 * 功能：对外返回珠子配置列表及国际化消息包。
 * 参数：items 配置列表；messages 国际化消息。
 * 返回：无，作为控制器响应体使用。
 */
public record BeadConfigListResponse(
        List<BeadConfigResponse> items,
        Map<String, Map<String, String>> messages
) {
}
