# 珠子工坊后端

## 技术栈
- Spring Boot 3.3.4
- Spring Web
- Spring Data JPA
- MySQL 8
- Java 17

## 目录说明
- `src/main/java`：后端业务代码
- `src/main/resources/application.yml`：后端配置
- `sql/zhuzi_backend_init.sql`：数据库初始化脚本

## 启动前准备
1. 安装并启动 MySQL 8
2. 执行 `sql/zhuzi_backend_init.sql`
3. 按实际环境修改 `application.yml`，或通过环境变量覆盖：
   - `DB_HOST`
   - `DB_PORT`
   - `DB_NAME`
   - `DB_USERNAME`
   - `DB_PASSWORD`

## 启动命令
```bash
mvn spring-boot:run
```

## 核心接口
- `GET /api/health`：健康检查
- `POST /api/designs/save`：保存设计
- `GET /api/designs`：查询设计列表
- `GET /api/designs/{id}`：查询设计详情
- `GET /api/designs/latest?route=/sandbox`：查询指定页面最近一条设计
- `DELETE /api/designs/{id}`：删除设计
- `GET /api/catalogs/sandbox-price`：查询启用中的沙盒价格表
- `GET /api/catalogs/sandbox-price?all=true`：查询全部价格表
- `PUT /api/catalogs/sandbox-price`：整体替换价格表
- `GET /api/beads/config`：查询 6 个固定珠子槽位配置与中英文消息包
- `PUT /api/beads/config/{id}`：更新单颗珠子配置（需管理员登录）
- `POST /api/admin/beads`：向空槽位新增珠子配置
- `DELETE /api/admin/beads/{id}`：删除指定槽位的珠子配置
- `POST /api/admin/beads/upload`：上传珠子图片并自动裁剪为圆形 PNG
- `GET /api/admin/bead-categories`：查询珠子类型与色系列表
- `POST /api/admin/bead-categories`：新增珠子类型或色系
- `PUT /api/admin/bead-categories/{id}`：编辑珠子类型或色系
- `DELETE /api/admin/bead-categories/{id}`：删除珠子类型或色系

## 管理后台接口
- `POST /api/admin/auth/login`：管理员登录
- `GET /api/admin/auth/me`：当前管理员信息
- `POST /api/admin/auth/logout`：管理员登出
- `GET /api/admin/dashboard`：后台首页统计
- `GET /api/admin/designs`：后台设计管理列表
- `GET /api/admin/designs/{id}`：后台设计详情
- `DELETE /api/admin/designs/{id}`：后台删除设计
- `GET /api/admin/catalogs/sandbox-price`：后台价格表列表
- `PUT /api/admin/catalogs/sandbox-price`：后台整体替换价格表

## 默认管理员
- 账号：`admin`
- 密码：`admin123`
- 说明：应用启动时会自动检查并补齐默认管理员账号；如 SQL 中管理员记录不存在或密码不匹配，系统会在启动时自动修正为默认值。

## 管理后台前端
- 访问地址：`http://127.0.0.1:8081/admin`
- 页面能力：
  - 管理员登录
  - 仪表盘统计
  - 设计记录管理
  - 沙盒价格表管理
  - 珠子配置管理（支持空槽位新增、删除、图片上传并自动圆形裁剪）
  - 珠子分类管理（珠子类型/珠子色系增删改）
- 说明：管理后台前端静态资源已内置在 `src/main/resources/static/admin/` 中，启动后端后即可同源访问，无需单独再启动一个管理前端服务。

## 珠子配置说明
- 槽位映射：
  - `1`：工坊顶部按钮 `水晶`
  - `2`：工坊顶部按钮 `沉香`
  - `3`：工坊顶部按钮 `菩提`
  - `4`：工坊顶部按钮 `文玩`
  - `5`：工坊顶部按钮 `配饰`
  - `6`：左侧栏 `白色系`
- 默认行为：
  - 仅在 `beads` 表为空时自动补齐 6 条默认槽位数据，避免已删除槽位在重启后被自动补回
  - 应用启动时自动补齐默认珠子类型和色系分类
  - `GET /api/beads/config` 同时返回 `zh/en` 消息包
  - H5 首屏请求失败时自动重试 3 次，之后回退到 `localStorage` 24h 缓存
  - H5 在 `8081` 同源部署时走相对路径；本地 `8123` 静态服务联调时自动请求 `http://127.0.0.1:8081/api/beads/config`
  - 后台图片上传成功后会生成 `/uploads/beads/*.png` 访问地址，并统一输出圆形透明背景 PNG
  - H5 会根据 `size(mm)` 动态换算图片像素大小，因此同类型同色系但尺寸不同的珠子图片展示大小会不同
  - 珠子配置现已新增 `name` 字段，后台卡片展示使用 `序号 + 名字` 的紧凑布局，表单中不再单独展示槽位字段

## 珠子分类说明
- 分类类型：
  - `TYPE`：珠子类型，如 `水晶`、`沉香`
  - `COLOR`：珠子色系，如 `紫色系`、`绿色系`
- 后台能力：
  - 可新增、编辑、启停、删除分类
  - 珠子配置页中的 `类型/色值` 已改为读取分类下拉选项

## 验证结果
- 后端编译：`mvn -q -DskipTests compile`
- 前端测试：`npm test`
- 当前测试结果：`31` 项全部通过

## 交付物
- 部署与回滚文档：`docs/bead-config-deploy.md`
- Postman 集合：`postman/zhuzi-bead-config.postman_collection.json`
