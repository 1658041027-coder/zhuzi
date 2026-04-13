package com.zhuzi.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * 功能：在生产环境中强制认证接口通过 HTTPS 传输，避免密码明文链路泄露。
 * 参数：过滤器自动接收请求与响应对象。
 * 返回：无，必要时直接拦截响应。
 */
@Component
public class AuthTransportSecurityFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        if (requiresHttps(request) && !isSecureRequest(request)) {
            response.setStatus(HttpStatus.UPGRADE_REQUIRED.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write("{\"ok\":false,\"code\":\"AUTH_HTTPS_REQUIRED\",\"message\":\"登录与注册接口必须通过 HTTPS 访问\"}");
            return;
        }
        filterChain.doFilter(request, response);
    }

    /**
     * 功能：判断当前请求是否属于需要强制 HTTPS 的认证接口。
     * 参数：request 当前请求。
     * 返回：boolean，需要强制 HTTPS 返回 true。
     */
    private boolean requiresHttps(HttpServletRequest request) {
        return request.getRequestURI().startsWith("/api/auth/");
    }

    /**
     * 功能：判断请求是否已通过 HTTPS 或本地开发白名单访问。
     * 参数：request 当前请求。
     * 返回：boolean，满足安全要求返回 true。
     */
    private boolean isSecureRequest(HttpServletRequest request) {
        if (request.isSecure()) {
            return true;
        }
        String forwardedProto = request.getHeader("X-Forwarded-Proto");
        if ("https".equalsIgnoreCase(forwardedProto)) {
            return true;
        }
        String host = String.valueOf(request.getServerName()).toLowerCase();
        return "localhost".equals(host) || "127.0.0.1".equals(host) || "::1".equals(host);
    }
}
