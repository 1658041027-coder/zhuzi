package com.zhuzi.backend.service;

import com.zhuzi.backend.dto.user.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {
    JwtResponse register(RegisterRequest request, MultipartFile avatar);
    JwtResponse login(LoginRequest request);
    JwtResponse refreshToken(RefreshTokenRequest request);
    void logout(RefreshTokenRequest request);
    UserResponse getUserProfileByPrincipal(String principal);
    UserResponse getUserProfile(Long id);
    UserResponse updateUserProfile(Long id, UpdateUserRequest request, MultipartFile avatar);

    /**
     * 功能：读取指定用户的收货地址列表。
     * 参数：id 用户编号。
     * 返回：List<UserAddressResponse>，地址列表。
     */
    java.util.List<UserAddressResponse> listUserAddresses(Long id);

    /**
     * 功能：为指定用户新增收货地址。
     * 参数：id 用户编号；request 地址保存请求。
     * 返回：UserAddressResponse，新增后的地址详情。
     */
    UserAddressResponse createUserAddress(Long id, SaveUserAddressRequest request);

    /**
     * 功能：更新指定用户的一条收货地址。
     * 参数：id 用户编号；addressId 地址编号；request 地址保存请求。
     * 返回：UserAddressResponse，更新后的地址详情。
     */
    UserAddressResponse updateUserAddress(Long id, Long addressId, SaveUserAddressRequest request);

    /**
     * 功能：删除指定用户的一条收货地址。
     * 参数：id 用户编号；addressId 地址编号。
     * 返回：void。
     */
    void deleteUserAddress(Long id, Long addressId);
    void resetPassword(Long id, ResetPasswordRequest request);
    
    // Admin methods
    Page<UserResponse> searchUsers(String username, Pageable pageable);
    UserResponse updateUserByAdmin(Long id, UpdateUserRequest request, MultipartFile avatar);
    void softDeleteUser(Long id);
    void batchSoftDeleteUsers(java.util.List<Long> ids);
}
