package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.BeadConfigListResponse;
import com.zhuzi.backend.dto.BeadConfigCreateRequest;
import com.zhuzi.backend.dto.BeadConfigRequest;
import com.zhuzi.backend.dto.BeadConfigResponse;

/**
 * 功能：定义珠子配置查询、更新与国际化消息下发能力。
 * 参数：无。
 * 返回：无，由具体实现类完成业务逻辑。
 */
public interface BeadConfigService {

    /**
     * 功能：查询全部珠子配置及 H5 所需的国际化消息包。
     * 参数：无。
     * 返回：BeadConfigListResponse，固定顺序的配置列表响应。
     */
    BeadConfigListResponse listConfigs();

    /**
     * 功能：新增指定槽位的珠子配置并执行完整校验。
     * 参数：request 新增请求。
     * 返回：BeadConfigResponse，新增后的配置结果。
     */
    BeadConfigResponse createConfig(BeadConfigCreateRequest request);

    /**
     * 功能：更新指定 id 的单颗珠子配置并执行完整校验。
     * 参数：id 配置主键；request 更新请求。
     * 返回：BeadConfigResponse，更新后的配置结果。
     */
    BeadConfigResponse updateConfig(Long id, BeadConfigRequest request);

    /**
     * 功能：删除指定槽位的珠子配置。
     * 参数：id 配置主键。
     * 返回：void，仅执行删除操作。
     */
    void deleteConfig(Long id);
}
