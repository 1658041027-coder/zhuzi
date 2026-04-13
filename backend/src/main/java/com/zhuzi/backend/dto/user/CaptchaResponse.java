package com.zhuzi.backend.dto.user;

/**
 * 功能：向前端返回登录验证码挑战题。
 * 参数：captchaId 验证码唯一标识；challenge 题目文案；expiresInSeconds 有效期秒数。
 * 返回：无，供控制器序列化为 JSON。
 */
public class CaptchaResponse {
    private final String captchaId;
    private final String challenge;
    private final long expiresInSeconds;

    public CaptchaResponse(String captchaId, String challenge, long expiresInSeconds) {
        this.captchaId = captchaId;
        this.challenge = challenge;
        this.expiresInSeconds = expiresInSeconds;
    }

    public String getCaptchaId() { return captchaId; }
    public String getChallenge() { return challenge; }
    public long getExpiresInSeconds() { return expiresInSeconds; }
}
