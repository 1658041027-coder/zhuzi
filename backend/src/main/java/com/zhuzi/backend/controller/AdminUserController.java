package com.zhuzi.backend.controller;

import com.zhuzi.backend.dto.user.UpdateUserRequest;
import com.zhuzi.backend.dto.user.UserResponse;
import com.zhuzi.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<Page<UserResponse>> listUsers(
            @RequestParam(required = false) String username,
            Pageable pageable) {
        return ResponseEntity.ok(userService.searchUsers(username, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserProfile(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable Long id,
            @Valid @RequestPart(value = "request", required = false) UpdateUserRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        UpdateUserRequest req = request != null ? request : new UpdateUserRequest();
        return ResponseEntity.ok(userService.updateUserByAdmin(id, req, avatar));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.softDeleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/batch-delete")
    public ResponseEntity<Void> batchDeleteUsers(@RequestBody List<Long> ids) {
        userService.batchSoftDeleteUsers(ids);
        return ResponseEntity.noContent().build();
    }
}
