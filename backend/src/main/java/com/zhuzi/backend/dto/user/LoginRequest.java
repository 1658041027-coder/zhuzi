package com.zhuzi.backend.dto.user;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {
    @NotBlank(message = "用户名或手机号不能为空")
    private String identifier;

    @NotBlank(message = "密码不能为空")
    private String password;

    private Boolean rememberMe = Boolean.FALSE;

    private Boolean autoLogin = Boolean.FALSE;

    private String captchaId;

    private String captchaAnswer;

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Boolean getRememberMe() { return rememberMe; }
    public void setRememberMe(Boolean rememberMe) { this.rememberMe = rememberMe; }

    public Boolean getAutoLogin() { return autoLogin; }
    public void setAutoLogin(Boolean autoLogin) { this.autoLogin = autoLogin; }

    public String getCaptchaId() { return captchaId; }
    public void setCaptchaId(String captchaId) { this.captchaId = captchaId; }

    public String getCaptchaAnswer() { return captchaAnswer; }
    public void setCaptchaAnswer(String captchaAnswer) { this.captchaAnswer = captchaAnswer; }
}
