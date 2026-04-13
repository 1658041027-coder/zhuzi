package com.zhuzi.backend.security;

import com.zhuzi.backend.dto.AdminAuthResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * 功能：解析后台管理令牌并为 `/api/admin/**` 请求注入认证上下文。
 * 参数：无。
 * 返回：无，通过 Spring Security 过滤链自动执行。
 */
@Component
public class AdminTokenFilter extends OncePerRequestFilter {

    private final AdminSessionStore adminSessionStore;

    public AdminTokenFilter(AdminSessionStore adminSessionStore) {
        this.adminSessionStore = adminSessionStore;
    }

    /**
     * 功能：仅对后台管理接口应用令牌过滤。
     * 参数：request 当前请求对象。
     * 返回：boolean，是否跳过本过滤器。
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return uri == null || !uri.startsWith("/api/admin/");
    }

    /**
     * 功能：从请求头解析 Bearer Token，并写入 Spring Security 上下文。
     * 参数：request 请求对象；response 响应对象；filterChain 过滤器链。
     * 返回：void，继续后续过滤流程。
     */
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (StringUtils.hasText(authHeader) && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            AdminAuthResponse session = adminSessionStore.getSession(token);
            if (session != null) {
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        session.username(),
                        token,
                        List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                );
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        }

        filterChain.doFilter(request, response);
    }
}
