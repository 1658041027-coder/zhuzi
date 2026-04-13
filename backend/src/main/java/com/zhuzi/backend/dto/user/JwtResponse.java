package com.zhuzi.backend.dto.user;

public class JwtResponse {
    private String accessToken;
    private String refreshToken;
    private String token;
    private String tokenType;
    private long expiresInSeconds;
    private long refreshExpiresInSeconds;
    private UserResponse user;

    public JwtResponse(String accessToken, String refreshToken, long expiresInSeconds, long refreshExpiresInSeconds, UserResponse user) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.token = accessToken;
        this.tokenType = "Bearer";
        this.expiresInSeconds = expiresInSeconds;
        this.refreshExpiresInSeconds = refreshExpiresInSeconds;
        this.user = user;
    }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
        this.token = accessToken;
    }

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }

    public String getToken() { return token; }
    public void setToken(String token) {
        this.token = token;
        this.accessToken = token;
    }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public long getExpiresInSeconds() { return expiresInSeconds; }
    public void setExpiresInSeconds(long expiresInSeconds) { this.expiresInSeconds = expiresInSeconds; }

    public long getRefreshExpiresInSeconds() { return refreshExpiresInSeconds; }
    public void setRefreshExpiresInSeconds(long refreshExpiresInSeconds) { this.refreshExpiresInSeconds = refreshExpiresInSeconds; }

    public UserResponse getUser() { return user; }
    public void setUser(UserResponse user) { this.user = user; }
}
