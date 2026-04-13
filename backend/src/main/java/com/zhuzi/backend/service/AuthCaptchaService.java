package com.zhuzi.backend.service;

import com.zhuzi.backend.common.BusinessException;
import com.zhuzi.backend.dto.user.CaptchaResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

/**
 * 功能：为登录防暴力破解场景提供轻量级数学验证码。
 * 参数：由业务方法接收验证码编号和答案。
 * 返回：验证码挑战或校验结果。
 */
@Service
public class AuthCaptchaService {
    private static final Duration CAPTCHA_TTL = Duration.ofMinutes(5);
    private final Map<String, CaptchaRecord> captchaStore = new ConcurrentHashMap<>();

    /**
     * 功能：生成一条新的数学验证码题目。
     * 参数：无。
     * 返回：CaptchaResponse，包含题目和有效期。
     */
    public CaptchaResponse createChallenge() {
        cleanupExpired();
        int left = ThreadLocalRandom.current().nextInt(1, 10);
        int right = ThreadLocalRandom.current().nextInt(1, 10);
        String captchaId = UUID.randomUUID().toString();
        captchaStore.put(captchaId, new CaptchaRecord(String.valueOf(left + right), LocalDateTime.now().plus(CAPTCHA_TTL)));
        return new CaptchaResponse(captchaId, left + " + " + right + " = ?", CAPTCHA_TTL.toSeconds());
    }

    /**
     * 功能：校验验证码答案，成功后立即销毁，防止重复使用。
     * 参数：captchaId 验证码编号；captchaAnswer 用户答案。
     * 返回：无，校验失败时抛出业务异常。
     */
    public void verify(String captchaId, String captchaAnswer) {
        cleanupExpired();
        CaptchaRecord record = captchaStore.get(captchaId);
        if (record == null || record.expiresAt().isBefore(LocalDateTime.now())) {
            captchaStore.remove(captchaId);
            throw new BusinessException("AUTH_CAPTCHA_EXPIRED", "验证码已过期，请重新获取", HttpStatus.BAD_REQUEST);
        }
        if (!record.answer().equals(String.valueOf(captchaAnswer).trim())) {
            throw new BusinessException("AUTH_CAPTCHA_INVALID", "验证码错误，请重新输入", HttpStatus.BAD_REQUEST);
        }
        captchaStore.remove(captchaId);
    }

    /**
     * 功能：清理过期验证码，避免内存持续增长。
     * 参数：无。
     * 返回：无。
     */
    private void cleanupExpired() {
        LocalDateTime now = LocalDateTime.now();
        captchaStore.entrySet().removeIf(entry -> entry.getValue().expiresAt().isBefore(now));
    }

    private record CaptchaRecord(String answer, LocalDateTime expiresAt) {
    }
}
