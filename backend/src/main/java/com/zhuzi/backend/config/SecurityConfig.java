package com.zhuzi.backend.config;

import com.zhuzi.backend.security.AdminTokenFilter;
import com.zhuzi.backend.security.AuthTransportSecurityFilter;
import com.zhuzi.backend.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * 功能：配置后台管理系统的安全策略和接口访问规则。
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public WebSecurityCustomizer webSecurityCustomizer() {
        // 静态资源完全绕过 Spring Security 过滤器链
        // 包含 uploads 和内置的 admin 静态资源
        return (web) -> web.ignoring()
                .requestMatchers("/uploads/**")
                .requestMatchers("/admin/**")
                .requestMatchers("/favicon.ico");
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   AdminTokenFilter adminTokenFilter,
                                                   JwtAuthenticationFilter jwtAuthenticationFilter,
                                                   AuthTransportSecurityFilter authTransportSecurityFilter) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .headers(headers -> headers
                        .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.quilljs.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdn.quilljs.com https://cdn.jsdelivr.net; img-src 'self' data: http: https; connect-src 'self' http: https;"))
                        .crossOriginResourcePolicy(corp -> corp.policy(org.springframework.security.web.header.writers.CrossOriginResourcePolicyHeaderWriter.CrossOriginResourcePolicy.CROSS_ORIGIN))
                )
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/api/health").permitAll()
                        .requestMatchers("/api/admin/auth/login").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/beads/config/**").permitAll()
                        .requestMatchers(HttpMethod.PUT, "/api/beads/config/**").authenticated()
                        .requestMatchers("/api/designs/**").permitAll()
                        .requestMatchers("/api/catalogs/sandbox-price/**").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/user/**").authenticated()
                        .anyRequest().permitAll()
                )
                .addFilterBefore(authTransportSecurityFilter, UsernamePasswordAuthenticationFilter.class)
                // Add Admin filter first, if it doesn't match, JwtAuthenticationFilter will handle /api/user etc.
                .addFilterBefore(adminTokenFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
