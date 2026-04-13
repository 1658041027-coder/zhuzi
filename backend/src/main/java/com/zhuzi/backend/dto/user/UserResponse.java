package com.zhuzi.backend.dto.user;

import com.zhuzi.backend.model.User;
import java.time.LocalDateTime;

public class UserResponse {
    private Long id;
    private String username;
    private String phone;
    private String nickname;
    private String avatarUrl;
    private String role;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;

    public UserResponse(User user) {
        this.id = user.getId();
        this.username = user.getUsername();
        this.phone = user.getPhone();
        this.nickname = user.getNickname();
        this.avatarUrl = user.getAvatarUrl();
        this.role = user.getRole();
        this.createdAt = user.getCreatedAt();
        this.lastLoginAt = user.getLastLoginAt();
    }

    // Getters
    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPhone() { return phone; }
    public String getNickname() { return nickname; }
    public String getAvatarUrl() { return avatarUrl; }
    public String getRole() { return role; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getLastLoginAt() { return lastLoginAt; }
}
