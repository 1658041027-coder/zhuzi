# 珠子工坊部署指南

## 环境要求
- **操作系统**: Linux/Mac/Windows
- **Java**: JDK 17 及以上
- **Maven**: 3.8 及以上
- **数据库**: MySQL 8.0 及以上
- **Web服务器**: Tomcat (Spring Boot内嵌)

## 1. 数据库配置
请在 MySQL 中创建数据库 `zhuzi_db`：
```sql
CREATE DATABASE IF NOT EXISTS zhuzi_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

初始化脚本 (`src/main/resources/schema.sql` 将由 Spring Data JPA 自动执行，或者根据 `ddl-auto: update` 生成)。
启动服务时，会自动创建默认管理员账号：
- **账号**: `admin`
- **密码**: `admin123`

## 2. 配置文件
修改 `application.yml` 中的配置，确保：
1. 数据库 URL, Username, Password 正确。
2. JWT 的 `secret` 设置为一个长且安全的随机字符串 (生产环境必须修改，建议超过256位)。
3. 文件上传的 `max-file-size` 和 `max-request-size` 为 `10MB`（已在代码中配置）。

## 3. 编译打包
在 `backend` 目录下执行：
```bash
mvn clean package -DskipTests
```
将生成 `target/backend-1.0.0.jar` 文件。

## 4. 启动服务
使用 java 命令启动服务：
```bash
java -jar target/backend-1.0.0.jar
```

## 5. 文件上传目录配置
应用运行后，将会在运行目录自动创建 `upload-data/` 文件夹用于存放上传的头像、容器图片和珠子图片。
- 头像文件目录：`upload-data/avatars/`
- 容器图片目录：`upload-data/containers/`
- 珠子图片目录：`upload-data/beads/`

## 6. 静态资源与前端代理
前端管理界面内嵌在 Spring Boot 的静态资源中。直接访问 `http://localhost:8081/admin` 即可进入管理后台。
H5 前端如独立部署，需注意处理跨域请求 (CORS)。应用已在代码中开启了对所有源的 CORS 允许。

## 7. Nginx 反向代理示例 (生产环境推荐)
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location /api/ {
        proxy_pass http://localhost:8081/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_addrs;
        
        # 允许上传大文件
        client_max_body_size 10M;
    }

    location /uploads/ {
        proxy_pass http://localhost:8081/uploads/;
    }

    location /admin/ {
        proxy_pass http://localhost:8081/admin/;
    }
}
```
