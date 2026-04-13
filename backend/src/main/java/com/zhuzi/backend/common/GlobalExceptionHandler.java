package com.zhuzi.backend.common;

import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.validation.FieldError;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

/**
 * 功能：统一处理后端接口异常，向前端返回稳定且中文友好的错误信息。
 * 参数：无。
 * 返回：无，通过 `@RestControllerAdvice` 全局生效。
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 功能：处理业务异常并返回 400 错误。
     * 参数：exception 业务异常对象。
     * 返回：ResponseEntity，包含中文错误消息的响应体。
     */
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<Map<String, Object>> handleBusinessException(BusinessException exception) {
        return ResponseEntity.status(exception.getStatus()).body(buildErrorBody(exception.getCode(), exception.getMessage()));
    }

    /**
     * 功能：处理请求体字段校验异常并返回首个字段错误。
     * 参数：exception 参数校验异常对象。
     * 返回：ResponseEntity，包含中文错误消息的响应体。
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleMethodArgumentNotValidException(MethodArgumentNotValidException exception) {
        FieldError fieldError = exception.getBindingResult().getFieldErrors().stream().findFirst().orElse(null);
        String message = fieldError == null ? "请求参数不合法" : fieldError.getDefaultMessage();
        return ResponseEntity.badRequest().body(buildErrorBody("VALIDATION_ERROR", message));
    }

    /**
     * 功能：处理路径参数与查询参数校验异常。
     * 参数：exception 约束校验异常对象。
     * 返回：ResponseEntity，包含中文错误消息的响应体。
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraintViolationException(ConstraintViolationException exception) {
        return ResponseEntity.badRequest().body(buildErrorBody("VALIDATION_ERROR", "请求参数校验失败"));
    }

    /**
     * 功能：处理 JSON 请求体反序列化失败或字段类型错误。
     * 参数：exception 请求体读取异常对象。
     * 返回：ResponseEntity，包含中文错误消息的响应体。
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleHttpMessageNotReadableException(HttpMessageNotReadableException exception) {
        return ResponseEntity.badRequest().body(buildErrorBody("BAD_REQUEST_BODY", "请求数据格式不正确，请检查请求内容"));
    }

    /**
     * 功能：处理上传文件超出服务端 multipart 限制的异常。
     * 参数：exception 上传超限异常对象。
     * 返回：ResponseEntity，包含明确上传大小提示的响应体。
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceededException(MaxUploadSizeExceededException exception) {
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(buildErrorBody("AUTH_AVATAR_TOO_LARGE", "头像文件不能超过 2MB"));
    }

    /**
     * 功能：处理 multipart 上传请求格式异常。
     * 参数：exception multipart 异常对象。
     * 返回：ResponseEntity，包含上传失败说明的响应体。
     */
    @ExceptionHandler(MultipartException.class)
    public ResponseEntity<Map<String, Object>> handleMultipartException(MultipartException exception) {
        return ResponseEntity.badRequest().body(buildErrorBody("AUTH_AVATAR_INVALID", "上传文件格式异常，请重新选择图片"));
    }

    /**
     * 功能：兜底处理未预期异常并返回 500 响应。
     * 参数：exception 未预期异常对象。
     * 返回：ResponseEntity，包含标准错误消息的响应体。
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(Exception exception) {
        exception.printStackTrace(); // 打印堆栈到控制台
        String message = "服务器内部异常: " + exception.getClass().getSimpleName() + " - " + exception.getMessage();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(buildErrorBody("INTERNAL_ERROR", message));
    }

    /**
     * 功能：构建统一错误响应体。
     * 参数：message string，错误提示。
     * 返回：Map，错误响应结构。
     */
    private Map<String, Object> buildErrorBody(String code, String message) {
        Map<String, Object> body = new HashMap<>();
        body.put("ok", false);
        body.put("code", code);
        body.put("message", message);
        return body;
    }
}
