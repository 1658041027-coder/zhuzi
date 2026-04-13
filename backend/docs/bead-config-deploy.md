# 珠子配置部署说明

## 环境变量
- `DB_HOST`：MySQL 主机，默认 `127.0.0.1`
- `DB_PORT`：MySQL 端口，默认 `3306`
- `DB_NAME`：数据库名，默认 `zhuzi_backend`
- `DB_USERNAME`：数据库账号，默认 `root`
- `DB_PASSWORD`：数据库密码，默认 `root`

## 部署步骤
1. 执行 `backend/sql/zhuzi_backend_init.sql`，初始化 `design_record`、`sandbox_price_catalog`、`admin_user`、`beads`、`bead_category` 五张表。
2. 在 `backend/` 目录执行 `mvn -q -DskipTests compile`，确认后端编译通过。
3. 启动 Spring Boot 后端。
4. 访问 `http://127.0.0.1:8081/admin`，使用 `admin / admin123` 登录后台。
5. 在后台“珠子配置”页维护 6 个固定槽位配置，可新增空槽位配置、删除配置、上传图片。
6. 在后台“珠子分类”页维护珠子类型与珠子色系。

## H5 联调
1. 若 H5 通过后端同源托管，前端自动请求相对路径 `/api/beads/config`。
2. 若 H5 通过 `8123` 等独立静态端口运行，前端自动请求 `http://127.0.0.1:8081/api/beads/config`。
3. 若生产环境后端域名不是 `127.0.0.1:8081`，可在页面加载前设置 `window.__ZHUZI_API_BASE__` 覆盖默认地址。

## 构建命令
```bash
mvn -q -DskipTests compile
npm test
```

## 回滚步骤
1. 停止当前后端进程。
2. 回退 `backend/`、`web/`、`说明文档.md` 到上一稳定版本。
3. 重新执行旧版本对应 SQL 或恢复数据库备份。
4. 重新启动旧版本后端并验证 `/api/beads/config`、`/admin`、H5 首页展示。

## 验证清单
- `GET /api/beads/config` 返回 6 条配置和 `zh/en` 消息包。
- 后台 `PUT /api/beads/config/{id}` 可保存单颗珠子配置。
- 后台 `POST /api/admin/beads`、`DELETE /api/admin/beads/{id}` 可新增/删除珠子配置。
- 后台 `POST /api/admin/beads/upload` 可上传图片并生成圆形 PNG 访问地址。
- 后台 `GET/POST/PUT/DELETE /api/admin/bead-categories` 可管理珠子类型和色系。
- 珠子配置卡片已改为 `序号 + 名字` 紧凑布局，表单中不再展示槽位字段。
- H5 工坊页顶部 5 个按钮和左侧 `白色系` 能显示配置图片、名称、尺寸。
- H5 会根据珠子 `size(mm)` 动态调整图片显示大小。
- 接口失败时 H5 会提示“网络异常，请稍后重试”，并在缓存有效时降级展示最近一次配置。
