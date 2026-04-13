package com.zhuzi.backend.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.Base64;

@Component
public class JwtUtils {
    private static final String ACCESS_TOKEN_TYPE = "access";
    private static final String REFRESH_TOKEN_TYPE = "refresh";

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expirationMs}")
    private int jwtExpirationMs;

    @Value("${jwt.refreshExpirationMs:2592000000}")
    private long refreshExpirationMs;

    private Key key() {
        return Keys.hmacShaKeyFor(Base64.getDecoder().decode(jwtSecret));
    }

    /**
     * 功能：生成访问令牌，供已登录接口鉴权使用。
     * 参数：username 用户名；role 角色。
     * 返回：String，访问令牌。
     */
    public String generateAccessToken(String username, String role) {
        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .claim("type", ACCESS_TOKEN_TYPE)
                .setIssuedAt(new Date())
                .setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * 功能：生成刷新令牌，供自动登录和续期使用。
     * 参数：username 用户名；role 角色。
     * 返回：String，刷新令牌。
     */
    public String generateRefreshToken(String username, String role) {
        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .claim("type", REFRESH_TOKEN_TYPE)
                .setIssuedAt(new Date())
                .setExpiration(new Date((new Date()).getTime() + refreshExpirationMs))
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * 功能：兼容旧调用方，默认生成访问令牌。
     * 参数：username 用户名；role 角色。
     * 返回：String，访问令牌。
     */
    public String generateJwtToken(String username, String role) {
        return generateAccessToken(username, role);
    }

    public String getUserNameFromJwtToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build()
                .parseClaimsJws(token).getBody().getSubject();
    }

    public String getRoleFromJwtToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build()
                .parseClaimsJws(token).getBody().get("role", String.class);
    }

    /**
     * 功能：获取令牌类型，区分访问令牌和刷新令牌。
     * 参数：token JWT 字符串。
     * 返回：String，令牌类型。
     */
    public String getTokenType(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build()
                .parseClaimsJws(token).getBody().get("type", String.class);
    }

    /**
     * 功能：获取令牌到期时间。
     * 参数：token JWT 字符串。
     * 返回：Date，到期时间。
     */
    public Date getExpirationDate(String token) {
        return Jwts.parserBuilder().setSigningKey(key()).build()
                .parseClaimsJws(token).getBody().getExpiration();
    }

    /**
     * 功能：判断刷新令牌是否有效。
     * 参数：token JWT 字符串。
     * 返回：boolean，是刷新令牌返回 true。
     */
    public boolean isRefreshToken(String token) {
        return REFRESH_TOKEN_TYPE.equals(getTokenType(token));
    }

    /**
     * 功能：返回访问令牌有效时长。
     * 参数：无。
     * 返回：long，秒数。
     */
    public long getAccessTokenExpiresInSeconds() {
        return jwtExpirationMs / 1000L;
    }

    /**
     * 功能：返回刷新令牌有效时长。
     * 参数：无。
     * 返回：long，秒数。
     */
    public long getRefreshTokenExpiresInSeconds() {
        return refreshExpirationMs / 1000L;
    }

    public boolean validateJwtToken(String authToken) {
        try {
            Jwts.parserBuilder().setSigningKey(key()).build().parse(authToken);
            return true;
        } catch (JwtException e) {
            System.out.println("Invalid JWT token: " + e.getMessage());
        }
        return false;
    }
}
