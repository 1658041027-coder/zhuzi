package com.zhuzi.backend.common;

import org.springframework.http.HttpStatus;

/**
 * 功能：表示业务校验失败或资源不存在等可预期异常。
 * 参数：message 异常消息。
 * 返回：无，供全局异常处理器转换为标准 HTTP 响应。
 */
public class BusinessException extends RuntimeException {
    private final String code;
    private final HttpStatus status;

    /**
     * 功能：构造业务异常对象。
     * 参数：message 业务异常消息。
     * 返回：无，初始化异常实例。
     */
    public BusinessException(String message) {
        this("BUSINESS_ERROR", message, HttpStatus.BAD_REQUEST);
    }

    /**
     * 功能：构造带错误码的业务异常对象。
     * 参数：code 错误码；message 业务异常消息。
     * 返回：无，初始化异常实例。
     */
    public BusinessException(String code, String message) {
        this(code, message, HttpStatus.BAD_REQUEST);
    }

    /**
     * 功能：构造带错误码和状态码的业务异常对象。
     * 参数：code 错误码；message 业务异常消息；status HTTP 状态码。
     * 返回：无，初始化异常实例。
     */
    public BusinessException(String code, String message, HttpStatus status) {
        super(message);
        this.code = code;
        this.status = status;
    }

    /**
     * 功能：获取错误码，供前端做精细化提示和分支处理。
     * 参数：无。
     * 返回：String，业务错误码。
     */
    public String getCode() {
        return code;
    }

    /**
     * 功能：获取 HTTP 状态码。
     * 参数：无。
     * 返回：HttpStatus，HTTP 状态码。
     */
    public HttpStatus getStatus() {
        return status;
    }
}
