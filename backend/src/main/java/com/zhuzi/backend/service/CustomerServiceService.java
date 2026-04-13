package com.zhuzi.backend.service;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.CustomerServiceRequest;
import com.zhuzi.backend.dto.CustomerServiceResponse;
import com.zhuzi.backend.entity.CustomerServiceEntity;
import com.zhuzi.backend.repository.CustomerServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 功能：处理客服管理的增删改查业务逻辑。
 * 参数：无。
 * 返回：向控制器层提供客服管理服务。
 */
@Service
public class CustomerServiceService {

    private final CustomerServiceRepository customerServiceRepository;
    private final BeadImageStorageService imageStorageService;

    /**
     * 功能：注入客服仓库与图片存储服务。
     * 参数：customerServiceRepository 客服仓库；imageStorageService 图片存储服务。
     * 返回：无。
     */
    public CustomerServiceService(CustomerServiceRepository customerServiceRepository,
                                  BeadImageStorageService imageStorageService) {
        this.customerServiceRepository = customerServiceRepository;
        this.imageStorageService = imageStorageService;
    }

    /**
     * 功能：查询全部客服列表，按主键升序返回。
     * 参数：无。
     * 返回：List<CustomerServiceResponse>，客服列表。
     */
    @Transactional(readOnly = true)
    public List<CustomerServiceResponse> listAll() {
        return customerServiceRepository.findAll().stream()
                .sorted((left, right) -> Long.compare(left.getId(), right.getId()))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * 功能：查询前台默认展示的一条客服记录。
     * 参数：无。
     * 返回：CustomerServiceResponse，默认客服信息。
     */
    @Transactional(readOnly = true)
    public CustomerServiceResponse getPrimaryCustomerService() {
        CustomerServiceEntity entity = customerServiceRepository.findFirstByOrderByIdAsc();
        if (entity == null) {
            throw new BusinessException("暂无可用客服，请稍后再试");
        }
        return mapToResponse(entity);
    }

    /**
     * 功能：创建客服记录。
     * 参数：request CustomerServiceRequest，客服请求体。
     * 返回：CustomerServiceResponse，创建后的客服信息。
     */
    @Transactional
    public CustomerServiceResponse createCustomerService(CustomerServiceRequest request) {
        CustomerServiceEntity entity = new CustomerServiceEntity();
        applyRequest(entity, request);
        Instant now = Instant.now();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        return mapToResponse(customerServiceRepository.save(entity));
    }

    /**
     * 功能：更新指定客服记录。
     * 参数：id Long，客服主键；request CustomerServiceRequest，请求体。
     * 返回：CustomerServiceResponse，更新后的客服信息。
     */
    @Transactional
    public CustomerServiceResponse updateCustomerService(Long id, CustomerServiceRequest request) {
        CustomerServiceEntity entity = customerServiceRepository.findById(id)
                .orElseThrow(() -> new BusinessException("客服不存在"));
        applyRequest(entity, request);
        entity.setUpdatedAt(Instant.now());
        return mapToResponse(customerServiceRepository.save(entity));
    }

    /**
     * 功能：删除指定客服记录。
     * 参数：id Long，客服主键。
     * 返回：void，仅执行删除。
     */
    @Transactional
    public void deleteCustomerService(Long id) {
        if (!customerServiceRepository.existsById(id)) {
            throw new BusinessException("客服不存在");
        }
        customerServiceRepository.deleteById(id);
    }

    /**
     * 功能：校验并应用客服请求字段。
     * 参数：entity CustomerServiceEntity，目标实体；request CustomerServiceRequest，请求体。
     * 返回：void，仅更新实体字段。
     */
    private void applyRequest(CustomerServiceEntity entity, CustomerServiceRequest request) {
        if (request == null) {
            throw new BusinessException("客服请求不能为空");
        }
        entity.setName(normalizeName(request.getName()));
        entity.setQrCodeUrl(normalizeQrCodeUrl(request.getQrCodeUrl()));
    }

    /**
     * 功能：校验客服名称。
     * 参数：value String，客服名称。
     * 返回：String，合法的客服名称。
     */
    private String normalizeName(String value) {
        if (!StringUtils.hasText(value)) {
            throw new BusinessException("客服名称不能为空");
        }
        String normalized = value.trim();
        if (normalized.length() > 100) {
            throw new BusinessException("客服名称长度不能超过 100 个字符");
        }
        return normalized;
    }

    /**
     * 功能：校验二维码图片地址是否为后台托管上传资源。
     * 参数：value String，二维码图片地址。
     * 返回：String，合法的二维码图片地址。
     */
    private String normalizeQrCodeUrl(String value) {
        if (!StringUtils.hasText(value)) {
            throw new BusinessException("请先上传二维码图片");
        }
        String normalized = value.trim();
        if (!imageStorageService.isManagedUploadUrl(normalized)) {
            throw new BusinessException("二维码图片必须使用后台上传资源");
        }
        if (!java.nio.file.Files.exists(imageStorageService.resolveStoredPath(normalized))) {
            throw new BusinessException("二维码图片不存在，请重新上传");
        }
        return normalized;
    }

    /**
     * 功能：将客服实体映射为响应对象。
     * 参数：entity CustomerServiceEntity，客服实体。
     * 返回：CustomerServiceResponse，客服响应对象。
     */
    private CustomerServiceResponse mapToResponse(CustomerServiceEntity entity) {
        CustomerServiceResponse response = new CustomerServiceResponse();
        response.setId(entity.getId());
        response.setName(entity.getName());
        response.setQrCodeUrl(entity.getQrCodeUrl());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());
        return response;
    }
}
