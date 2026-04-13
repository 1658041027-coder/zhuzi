package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.DesignRecordResponse;
import com.zhuzi.backend.dto.DesignSaveRequest;

import java.util.List;

/**
 * 功能：定义设计记录领域的核心业务能力。
 * 参数：无。
 * 返回：无，由具体实现类完成业务逻辑。
 */
public interface DesignRecordService {

    /**
     * 功能：保存或覆盖一条设计记录。
     * 参数：request 前端提交的设计保存请求。
     * 返回：DesignRecordResponse，保存后的标准记录。
     */
    DesignRecordResponse saveDesign(DesignSaveRequest request);

    /**
     * 功能：查询全部设计记录。
     * 参数：无。
     * 返回：List，按更新时间倒序排列的设计记录列表。
     */
    List<DesignRecordResponse> listDesigns();

    /**
     * 功能：按主键查询单条设计记录。
     * 参数：id 设计记录主键。
     * 返回：DesignRecordResponse，查询到的设计详情。
     */
    DesignRecordResponse getDesign(String id);

    /**
     * 功能：查询某个路由最近的一条设计记录。
     * 参数：route 路由键。
     * 返回：DesignRecordResponse，最近设计记录；不存在时返回 null。
     */
    DesignRecordResponse getLatestDesign(String route);

    /**
     * 功能：切换设计记录的公开状态。
     * 参数：id 设计记录主键。
     * 返回：DesignRecordResponse，更新后的设计记录。
     */
    DesignRecordResponse togglePublic(String id);

    /**
     * 功能：删除一条设计记录。
     * 参数：id 设计记录主键。
     * 返回：void。
     */
    void deleteDesign(String id);

    /**
     * 功能：查询所有公开的设计记录。
     * 参数：无。
     * 返回：List，所有公开的设计记录列表。
     */
    List<DesignRecordResponse> listPublicDesigns();

    /**
     * 功能：原子递增设计购买数。
     * 参数：id 设计记录主键。
     * 返回：void。
     */
    void incrementPurchaseCount(String id);
}
