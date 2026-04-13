package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.BeadCategoryListResponse;
import com.zhuzi.backend.dto.BeadCategoryRequest;
import com.zhuzi.backend.dto.BeadCategoryResponse;

/**
 * 功能：定义后台珠子分类的查询、新增、编辑与删除能力。
 * 参数：无。
 * 返回：无，由具体实现类完成业务逻辑。
 */
public interface BeadCategoryService {

    /**
     * 功能：查询全部珠子分类列表。
     * 参数：无。
     * 返回：BeadCategoryListResponse，排序后的分类列表。
     */
    BeadCategoryListResponse listCategories();

    /**
     * 功能：新增一条珠子分类。
     * 参数：request 分类新增请求。
     * 返回：BeadCategoryResponse，新增后的分类信息。
     */
    BeadCategoryResponse createCategory(BeadCategoryRequest request);

    /**
     * 功能：更新指定主键的珠子分类。
     * 参数：id 分类主键；request 更新请求。
     * 返回：BeadCategoryResponse，更新后的分类信息。
     */
    BeadCategoryResponse updateCategory(Long id, BeadCategoryRequest request);

    /**
     * 功能：删除指定主键的珠子分类。
     * 参数：id 分类主键。
     * 返回：void，仅执行删除操作。
     */
    void deleteCategory(Long id);
}
