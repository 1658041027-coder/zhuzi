package com.zhuzi.backend.dto.user;

import jakarta.validation.constraints.Size;

public class UpdateUserRequest {
    @Size(max = 20, message = "昵称最长20个字符")
    private String nickname;
    private String avatarUrl;

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
}
