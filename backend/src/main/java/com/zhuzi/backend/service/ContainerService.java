package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.ContainerRequest;
import com.zhuzi.backend.dto.ContainerResponse;
import com.zhuzi.backend.entity.ContainerEntity;
import com.zhuzi.backend.repository.ContainerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 功能：处理容器相关的业务逻辑。
 * 参数：无。
 * 返回：向 Controller 提供增删改查服务。
 */
@Service
public class ContainerService {

    private final ContainerRepository containerRepository;

    public ContainerService(ContainerRepository containerRepository) {
        this.containerRepository = containerRepository;
    }

    @Transactional(readOnly = true)
    public List<ContainerResponse> listAll() {
        return containerRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public ContainerResponse createContainer(ContainerRequest request) {
        ContainerEntity entity = new ContainerEntity();
        entity.setName(request.getName());
        entity.setImageUrl(request.getImageUrl());
        entity.setCreatedAt(Instant.now());
        entity.setUpdatedAt(Instant.now());
        ContainerEntity saved = containerRepository.save(entity);
        return mapToResponse(saved);
    }

    @Transactional
    public ContainerResponse updateContainer(Long id, ContainerRequest request) {
        ContainerEntity entity = containerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("容器不存在: " + id));
        entity.setName(request.getName());
        entity.setImageUrl(request.getImageUrl());
        entity.setUpdatedAt(Instant.now());
        ContainerEntity saved = containerRepository.save(entity);
        return mapToResponse(saved);
    }

    @Transactional
    public void deleteContainer(Long id) {
        if (!containerRepository.existsById(id)) {
            throw new IllegalArgumentException("容器不存在: " + id);
        }
        containerRepository.deleteById(id);
    }

    private ContainerResponse mapToResponse(ContainerEntity entity) {
        ContainerResponse response = new ContainerResponse();
        response.setId(entity.getId());
        response.setName(entity.getName());
        response.setImageUrl(entity.getImageUrl());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());
        return response;
    }
}
