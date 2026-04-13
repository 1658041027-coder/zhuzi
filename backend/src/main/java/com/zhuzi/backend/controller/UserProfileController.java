package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.user.ResetPasswordRequest;
import com.zhuzi.backend.dto.user.SaveUserAddressRequest;
import com.zhuzi.backend.dto.user.UpdateUserRequest;
import com.zhuzi.backend.dto.user.UserAddressResponse;
import com.zhuzi.backend.dto.user.UserResponse;
import com.zhuzi.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserProfileController {

    private final UserService userService;

    public UserProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile(Authentication authentication) {
        return ResponseEntity.ok(userService.getUserProfileByPrincipal(authentication.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestPart(value = "request", required = false) UpdateUserRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        
        UpdateUserRequest req = request != null ? request : new UpdateUserRequest();
        Long currentUserId = userService.getUserProfileByPrincipal(authentication.getName()).getId();
        return ResponseEntity.ok(userService.updateUserProfile(currentUserId, req, avatar));
    }

    /**
     * 功能：读取当前登录用户的收货地址列表。
     * 参数：authentication 当前登录用户认证信息。
     * 返回：ResponseEntity<List<UserAddressResponse>>，地址列表响应。
     */
    @GetMapping("/addresses")
    public ResponseEntity<List<UserAddressResponse>> listAddresses(Authentication authentication) {
        Long currentUserId = userService.getUserProfileByPrincipal(authentication.getName()).getId();
        return ResponseEntity.ok(userService.listUserAddresses(currentUserId));
    }

    /**
     * 功能：为当前登录用户新增收货地址。
     * 参数：authentication 当前登录用户认证信息；request 地址保存请求。
     * 返回：ResponseEntity<UserAddressResponse>，新增后的地址详情。
     */
    @PostMapping("/addresses")
    public ResponseEntity<UserAddressResponse> createAddress(
            Authentication authentication,
            @Valid @RequestBody SaveUserAddressRequest request) {
        Long currentUserId = userService.getUserProfileByPrincipal(authentication.getName()).getId();
        return ResponseEntity.ok(userService.createUserAddress(currentUserId, request));
    }

    /**
     * 功能：更新当前登录用户的指定收货地址。
     * 参数：authentication 当前登录用户认证信息；addressId 地址编号；request 地址保存请求。
     * 返回：ResponseEntity<UserAddressResponse>，更新后的地址详情。
     */
    @PutMapping("/addresses/{addressId}")
    public ResponseEntity<UserAddressResponse> updateAddress(
            Authentication authentication,
            @PathVariable Long addressId,
            @Valid @RequestBody SaveUserAddressRequest request) {
        Long currentUserId = userService.getUserProfileByPrincipal(authentication.getName()).getId();
        return ResponseEntity.ok(userService.updateUserAddress(currentUserId, addressId, request));
    }

    /**
     * 功能：删除当前登录用户的指定收货地址。
     * 参数：authentication 当前登录用户认证信息；addressId 地址编号。
     * 返回：ResponseEntity<Void>，删除成功响应。
     */
    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<Void> deleteAddress(
            Authentication authentication,
            @PathVariable Long addressId) {
        Long currentUserId = userService.getUserProfileByPrincipal(authentication.getName()).getId();
        userService.deleteUserAddress(currentUserId, addressId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(
            Authentication authentication,
            @Valid @RequestBody ResetPasswordRequest request) {
        Long currentUserId = userService.getUserProfileByPrincipal(authentication.getName()).getId();
        userService.resetPassword(currentUserId, request);
        return ResponseEntity.ok().build();
    }
}
